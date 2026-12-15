class_name GameEngine
extends RefCounted

## Pure deterministic Blocky Blaster v5.0 gameplay engine.
## Handles placement, 33 special blocks, 4-Gem line scoring, 3-Layer 3D decks (strictly max 3 layers),
## Stage 4 Rotate 90° & Stage 7 Gravity Shift, floor tiles, 10 bosses, dynamic events, and hover preview.

static func has_card(g: Dictionary, card_name: String) -> bool:
	for cid in g.get("build", []):
		if String(CardCatalog.get_card(int(cid))["name"]) == card_name:
			return true
	return false

static func occupied(g: Dictionary) -> PackedInt32Array:
	var geo := BoardGeo.get_board(int(g["board"]))
	var b: Array = g["b"]
	var out: Array[int] = []
	for idx in geo.active:
		if b[idx] != null:
			out.append(idx)
	return PackedInt32Array(out)

static func hit(g: Dictionary, cells: PackedInt32Array) -> void:
	var geo := BoardGeo.get_board(int(g["board"]))
	var b: Array = g["b"]
	var seen: Dictionary = g["seen"]
	var queue: Array = g["queue"]
	var total := geo.size * geo.size
	for i in cells:
		if i >= 0 and i < total and geo.mask[i] == 1 and b[i] != null and not seen.has(i):
			seen[i] = true
			queue.append(i)

static func add_time(g: Dictionary, secs: float) -> void:
	if int(g["mode"]) != 2:
		return
	g["clock"] = float(g["clock"]) + secs
	g["gain"] = float(g.get("gain", 0.0)) + secs
	g["prev_time"] = secs

static func add_freeze(g: Dictionary, secs: float) -> void:
	if int(g["mode"]) != 2:
		return
	g["ice"] = float(g["ice"]) + secs
	g["freezes"] = int(g["freezes"]) + 1

static func tick_clock(g: Dictionary, dt: float) -> bool:
	g["elapsed"] = float(g["elapsed"]) + dt
	var ice := float(g["ice"])
	var f := minf(dt, ice)
	g["ice"] = ice - f
	var rem := dt - f
	var rate := 1.0
	var boss := String(g["boss"])
	var elapsed := float(g["elapsed"])
	if boss == "Tick-Tock Sprinter" and (int(floor(elapsed / 6.0)) % 2) == 1:
		rate = 1.45
	elif boss == "Bell-Ringer Boss":
		rate = 1.4 if (int(floor(elapsed / 5.0)) % 2) == 1 else 0.65
	if has_card(g, "Time Dilation"):
		rate *= 0.8
	g["clock"] = float(g["clock"]) - rem * rate
	if float(g["clock"]) <= 0.0 and not bool(g.get("saved", false)) and has_card(g, "Last Second"):
		g["clock"] = float(g["clock"]) + 5.0
		g["saved"] = true
	return float(g["clock"]) <= 0.0

static func make_tile(g: Dictionary, c: int, h: int = 0) -> Dictionary:
	var s := -1
	var next_q: Array = g["next"]
	if not next_q.is_empty():
		s = int(next_q.pop_front())
	elif CardCatalog.rnd(g, 100) < int(g["rate"]):
		if int(g["mode"]) == 2:
			s = CardCatalog.rnd(g, 33)
		else:
			var pool := []
			for k in range(30):
				pool.append(k)
			pool.append(32)
			s = int(CardCatalog.pick(g, pool))
	return {"c": c % CardCatalog.NUM_GEMS, "h": h, "s": s}

static func tile_fixed(c: int, s: int, h: int = 0) -> Dictionary:
	return {"c": c % CardCatalog.NUM_GEMS, "h": h, "s": s}

static func deal(g: Dictionary) -> void:
	var shapes := Pieces.get_shapes()
	var wedges := Pieces.get_wedges()
	var pool_limit := mini(shapes.size(), 12 + int(g["level"]) * 6)
	var pool: Array = shapes.slice(0, pool_limit)
	if bool(g.get("ban_big", false)):
		pool = pool.filter(func(p: Array) -> bool: return p.size() <= 4)
	if pool.is_empty():
		pool = shapes.slice(0, 12)

	var pref_c: Variant = g.get("prefer_color", null)
	var c := int(pref_c) if (pref_c != null and CardCatalog.rnd(g, 3) != 0) else CardCatalog.rnd(g, CardCatalog.NUM_GEMS)
	var h := CardCatalog.rnd(g, 4) + 1
	var split := (int(g["moves"]) == 0 and int(g["level"]) == 1) or bool(g.get("force_tri", false)) or CardCatalog.rnd(g, 5) == 0

	var tray: Array = []
	for k in range(3):
		var base_p: Array
		if split and k < 2:
			base_p = [{"x": 0, "y": 0, "h": ((h + 1) % 4) + 1 if k == 1 else h}]
		else:
			base_p = CardCatalog.pick(g, pool)
		if int(g["moves"]) == 0 and int(g["level"]) == 1 and k == 2:
			base_p = shapes[3]
		if int(g["level"]) >= 3 and k == 2 and CardCatalog.rnd(g, 5) == 0:
			base_p = CardCatalog.pick(g, wedges)
		var mono := bool(g.get("all_mono_tray", false)) or CardCatalog.rnd(g, 6) > 0
		var color := int(pref_c) if (pref_c != null and CardCatalog.rnd(g, 2) != 0) else (c if CardCatalog.rnd(g, 3) != 0 else CardCatalog.rnd(g, CardCatalog.NUM_GEMS))
		var piece_blocks: Array = []
		for a in base_p:
			var t := make_tile(g, color if mono else CardCatalog.rnd(g, CardCatalog.NUM_GEMS), int(a.get("h", 0)))
			t["x"] = int(a["x"])
			t["y"] = int(a["y"])
			piece_blocks.append(t)
		tray.append(piece_blocks)
	g["tray"] = tray
	g["rotated"] = false
	g["mirror_used"] = false
	g["deals"] = int(g.get("deals", 0)) + 1
	CardEffects.emit(g, "deal")

static func is_valid(g: Dictionary, p: Variant, x: int, y: int) -> bool:
	if p == null or typeof(p) != TYPE_ARRAY or (p as Array).is_empty() or x < 0 or y < 0:
		return false
	var geo := BoardGeo.get_board(int(g["board"]))
	var s := geo.size
	var b: Array = g["b"]
	var ghost := bool(g.get("ghost", false))
	for a in (p as Array):
		var nx := x + int(a["x"])
		var ny := y + int(a["y"])
		if nx < 0 or ny < 0 or nx >= s or ny >= s:
			return false
		var idx := nx + s * ny
		if geo.mask[idx] == 0:
			return false
		var cur: Variant = b[idx]
		if cur != null and not ghost:
			var bh := int(cur.get("h", 0))
			var ah := int(a.get("h", 0))
			if not (bh > 0 and ah > 0 and absi(bh - ah) == 2):
				return false
	return true

# 3-Layer 3D Deck (strictly capped at max 3 layers)
static func sync_active_layer(g: Dictionary) -> void:
	if int(g.get("layers", 1)) <= 1:
		return
	var lb: Array = g.get("layer_boards", [])
	var la: Array = g.get("layer_armors", [])
	var cur := int(g.get("layer", 0))
	if cur >= 0 and cur < lb.size():
		lb[cur] = g["b"]
	if cur >= 0 and cur < la.size():
		la[cur] = g["armor"]

static func switch_layer(g: Dictionary, idx: int) -> bool:
	var layers := int(g.get("layers", 1))
	if layers <= 1 or idx < 0 or idx >= layers or idx == int(g.get("layer", 0)):
		return false
	sync_active_layer(g)
	g["layer"] = idx
	g["b"] = g["layer_boards"][idx]
	g["armor"] = g["layer_armors"][idx]
	return true

static func apply_board_manip(g: Dictionary) -> bool:
	var manip := String(g.get("manip", ""))
	if manip.is_empty() or int(g.get("manip_uses", 0)) <= 0:
		return false
	var geo := BoardGeo.get_board(int(g["board"]))
	var s := geo.size
	if manip == "rotate":
		if occupied(g).is_empty():
			return false
		var next_b: Array = []
		next_b.resize(s * s)
		next_b.fill(null)
		var next_a := {}
		var overflow: Array = []
		var b: Array = g["b"]
		var armor: Dictionary = g["armor"]
		for i in geo.active:
			if b[i] == null:
				continue
			var nx := s - 1 - geo.gy(i)
			var ny := geo.gx(i)
			var ni := ny * s + nx
			var t: Dictionary = b[i].duplicate(true)
			if int(t.get("h", 0)) > 0:
				t["h"] = (int(t["h"]) % 4) + 1
			if geo.mask[ni] == 1 and next_b[ni] == null:
				next_b[ni] = t
				if armor.has(i):
					next_a[ni] = armor[i]
			else:
				overflow.append({"i": i, "t": t, "a": armor.get(i, 0)})
		for o in overflow:
			var dest := -1
			if next_b[int(o["i"])] == null:
				dest = int(o["i"])
			else:
				for k in geo.active:
					if next_b[k] == null:
						dest = k
						break
			if dest >= 0:
				next_b[dest] = o["t"]
				if int(o["a"]) > 0:
					next_a[dest] = o["a"]
		g["b"] = next_b
		g["armor"] = next_a
		sync_active_layer(g)
		g["manip_uses"] = int(g["manip_uses"]) - 1
		g["last_manip"] = manip
		return true
	elif manip == "gravity":
		var b: Array = g["b"]
		var armor: Dictionary = g["armor"]
		var moved := 0
		for x in range(s):
			for y in range(s - 2, -1, -1):
				var i := y * s + x
				if geo.mask[i] == 0 or b[i] == null or armor.has(i):
					continue
				var ty := y
				while ty + 1 < s and geo.mask[(ty + 1) * s + x] == 1 and b[(ty + 1) * s + x] == null:
					ty += 1
				if ty != y:
					b[ty * s + x] = b[i]
					b[i] = null
					moved += 1
		if moved == 0:
			return false
		sync_active_layer(g)
		g["manip_uses"] = int(g["manip_uses"]) - 1
		g["last_manip"] = manip
		return true
	return false

static func best_move(g: Dictionary, only_slot: int = -1) -> Variant:
	var geo := BoardGeo.get_board(int(g["board"]))
	var s := geo.size
	var b: Array = g["b"]
	var line_counts: Array[int] = []
	for l in geo.lines:
		var cnt := 0
		for i in l:
			if b[i] != null and int(b[i].get("h", 0)) == 0:
				cnt += 1
		line_counts.append(cnt)

	var best_score := -1e18
	var best_m: Variant = null
	var tray: Array = g["tray"]
	var stars: Array = g.get("star_tiles", [])
	for k in range(tray.size()):
		if only_slot >= 0 and only_slot != k:
			continue
		var p: Variant = tray[k]
		if p == null:
			continue
		for i in geo.active:
			var x := geo.gx(i)
			var y := geo.gy(i)
			if not is_valid(g, p, x, y):
				continue
			var v := 0.0
			var d := {}
			for a in (p as Array):
				var j := i + int(a["x"]) + int(a["y"]) * s
				if b[j] != null:
					if int(a.get("h", 0)) > 0:
						v += 5800.0 if int(b[j]["c"]) == int(a["c"]) else 5000.0
					else:
						v -= 10.0
				if stars.has(j):
					v += 35.0
				for ln in [geo.gy(j), s + geo.gx(j)]:
					var ln_len: int = geo.lines[ln].size()
					if ln_len < 4:
						continue
					var n := int(d.get(ln, line_counts[ln])) + 1
					d[ln] = n
					v += 1600.0 if n == ln_len else float(n * n) * (10.0 / float(ln_len))
				if geo.is_edge(j):
					v += 3.0
				for nb in geo.near[j]:
					if b[nb] != null:
						v += 12.0 if int(b[nb]["c"]) == int(a["c"]) else 1.0
			if v > best_score:
				best_score = v
				best_m = [k, x, y]
	return best_m

static func turn_fit(g: Dictionary) -> Variant:
	var m: Variant = best_move(g)
	if m != null:
		return {"m": m, "turns": 0}
	var tray: Array = g["tray"]
	for k in range(tray.size()):
		var p: Variant = tray[k]
		if p == null:
			continue
		var rp: Array = p
		for turns in range(1, 4):
			rp = Pieces.rotate_piece(rp)
			var probe := g.duplicate(false)
			var tcopy := tray.duplicate(false)
			tcopy[k] = rp
			probe["tray"] = tcopy
			m = best_move(probe, k)
			if m != null:
				return {"m": m, "p": rp, "turns": turns}
	return null

static func has_any_layer_fit(g: Dictionary) -> Variant:
	var cur_fit: Variant = turn_fit(g)
	if cur_fit != null:
		return {"layer": int(g.get("layer", 0)), "fit": cur_fit}
	var layers := int(g.get("layers", 1))
	if layers <= 1:
		return null
	var orig := int(g.get("layer", 0))
	for l in range(layers):
		if l == orig:
			continue
		var probe := g.duplicate(false)
		probe["b"] = g["layer_boards"][l]
		probe["armor"] = g["layer_armors"][l]
		var f: Variant = turn_fit(probe)
		if f != null:
			return {"layer": l, "fit": f}
	return null

static func pick_meteor_target(g: Dictionary) -> void:
	var geo := BoardGeo.get_board(int(g["board"]))
	var b: Array = g["b"]
	var empties: Array = []
	for i in geo.active:
		if b[i] == null:
			empties.append(i)
	g["meteor_target"] = int(CardCatalog.pick(g, empties)) if not empties.is_empty() else -1

static func trigger_special(g: Dictionary, i: int, a: Dictionary) -> void:
	var geo := BoardGeo.get_board(int(g["board"]))
	var s := int(a["s"])
	var b: Array = g["b"]
	var row: PackedInt32Array = geo.lines[geo.gy(i)]
	var col: PackedInt32Array = geo.lines[geo.size + geo.gx(i)]
	if s == 15:
		g["rocket_row"] = geo.gy(i)
	g["hits"] = int(g.get("hits", 0)) + 1
	if not g.has("tally"):
		g["tally"] = {}
	if not g.has("q"):
		g["q"] = {}
	var tally: Dictionary = g["tally"]
	tally[s] = int(tally.get(s, 0)) + 1
	var start_base := float(g.get("base", 0.0))
	g["base"] = start_base + 45.0
	CardEffects.emit(g, "special", {"s": s, "i": i, "a": a})

	var same_color := func(j: int) -> bool:
		return b[j] != null and (int(b[j]["c"]) == int(a["c"]) or int(b[j].get("c2", -1)) == int(a["c"]))

	var diag := func(sign_v: int) -> PackedInt32Array:
		var out: Array[int] = []
		var cx := geo.gx(i)
		var cy := geo.gy(i)
		for j in geo.active:
			if geo.gx(j) - cx == sign_v * (geo.gy(j) - cy):
				out.append(j)
		return PackedInt32Array(out)

	match s:
		0: hit(g, geo.ring(i, 1))
		1: g["moon"] = true
		2:
			g["base"] = float(g["base"]) + (450.0 if bool(g.get("moon", false)) else 150.0)
			g["moon"] = false
		3:
			hit(g, col)
			g["bolt_cols"].append(geo.gx(i))
		4: g["base"] = float(g["base"]) + 70.0
		5: g["base"] = float(g["base"]) + 125.0
		6: g["mul"] = float(g["mul"]) * 1.5
		7:
			var visited := {i: true}
			var q: Array[int] = [i]
			while not q.is_empty():
				var cur: int = q.pop_front()
				for nb in geo.near[cur]:
					if not visited.has(nb) and same_color.call(nb):
						visited[nb] = true
						q.append(nb)
			var arr: Array[int] = []
			for k in visited.keys():
				arr.append(int(k))
			hit(g, PackedInt32Array(arr))
		8:
			for j in geo.ring(i, 1):
				g["cold"][j] = true
			if String(g["boss"]) == "Freeze-Tag Clock":
				g["base"] = float(g["base"]) + 500.0
		9: hit(g, geo.ring(i, 2))
		10: g["mul"] = float(g["mul"]) * 2.0
		11: g["base"] = float(g["base"]) + float(g.get("last_special", 75.0))
		12:
			var pull: Array[int] = []
			for ry in range(geo.size):
				for j in geo.lines[ry]:
					if same_color.call(j):
						pull.append(j)
						break
			hit(g, PackedInt32Array(pull))
		13: g["base"] = float(g["base"]) + float(CardCatalog.rnd(g, 501))
		14: hit(g, geo.ring(geo.reflect(i), 1))
		15:
			var targets: Array[int] = []
			for j in row:
				targets.append(j)
			for j in geo.near[i]:
				targets.append(j)
			hit(g, PackedInt32Array(targets))
		16: g["base"] = float(g["base"]) + float((geo.active.size() - occupied(g).size()) * 3)
		17: hit(g, geo.ring(CardCatalog.pick_int(g, geo.active), 1))
		18: g["base"] = float(g["base"]) + 90.0
		19: g["base"] = float(g["base"]) + float(int(g["hits"]) * 85)
		20:
			var rays: Array[int] = []
			for j in row: rays.append(j)
			for j in col: rays.append(j)
			for j in diag.call(1): rays.append(j)
			for j in diag.call(-1): rays.append(j)
			hit(g, PackedInt32Array(rays))
		21:
			hit(g, diag.call(1))
			g["slashes"].append([i, 1])
		22:
			hit(g, diag.call(-1))
			g["slashes"].append([i, -1])
		23:
			var best_c := -1
			var best_d := -1
			for cidx in geo.corners:
				if b[cidx] != null and geo.dist(cidx, i) > best_d:
					best_d = geo.dist(cidx, i)
					best_c = cidx
			if best_c >= 0:
				hit(g, PackedInt32Array([best_c]))
		24: g["base"] = float(g["base"]) + float(g.get("last_line", 60.0))
		25: g["base"] = float(g["base"]) + (1500.0 if CardCatalog.rnd(g, 5) == 0 else 50.0)
		26:
			var jellies: Array[int] = []
			for j in geo.active:
				if b[j] != null and int(b[j]["s"]) == 26:
					jellies.append(j)
			hit(g, PackedInt32Array(jellies))
		27:
			var specs: Array[int] = []
			for j in geo.active:
				if b[j] != null and int(b[j]["s"]) >= 0:
					specs.append(j)
			hit(g, PackedInt32Array(specs))
		28:
			for j in geo.ring(i, 1):
				if b[j] != null:
					b[j]["c"] = int(a["c"])
		29:
			var matching: Array[int] = []
			for j in geo.active:
				if same_color.call(j):
					matching.append(j)
			hit(g, PackedInt32Array(matching))
		30:
			if int(g["mode"]) == 2:
				add_time(g, 2.0)
			else:
				g["base"] = float(g["base"]) + 120.0
		31:
			if int(g["mode"]) == 2:
				add_time(g, 4.0)
			else:
				g["base"] = float(g["base"]) + 180.0
		32:
			var best_col: PackedInt32Array = PackedInt32Array()
			var best_cnt := -1
			for cx in range(geo.size):
				var cl: PackedInt32Array = geo.lines[geo.size + cx]
				if cl.is_empty():
					continue
				var cnt := 0
				for j in cl:
					if b[j] != null:
						cnt += 1
				if cnt > best_cnt:
					best_cnt = cnt
					best_col = cl
			if not best_col.is_empty():
				hit(g, best_col)
				g["base"] = float(g["base"]) + float(40 * best_cnt)
				g["beam"] = geo.gx(best_col[0])
	g["last_special"] = float(g["base"]) - start_base

static func clear_line(g: Dictionary, l: PackedInt32Array, ln_idx: int) -> void:
	var geo := BoardGeo.get_board(int(g["board"]))
	var b: Array = g["b"]
	var line_len := l.size()
	var cs: Array[int] = []
	var freq := [0, 0, 0, 0]
	for idx in l:
		var c := int(b[idx]["c"]) % CardCatalog.NUM_GEMS
		cs.append(c)
		freq[c] += 1
	for k in range(line_len):
		var a: Dictionary = b[l[k]]
		var c2 := int(a.get("c2", -1))
		if c2 >= 0 and c2 != int(a["c"]):
			var cc := c2 % CardCatalog.NUM_GEMS
			if freq[cc] > freq[cs[k]]:
				freq[cs[k]] -= 1
				cs[k] = cc
				freq[cc] += 1
	for k in range(line_len):
		var sp := int(b[l[k]]["s"])
		if sp == 4 or sp == 18:
			freq[cs[k]] -= 1
			var pick_c := 0
			for ci in range(CardCatalog.NUM_GEMS):
				if (sp == 4 and freq[ci] < freq[pick_c]) or (sp == 18 and freq[ci] > freq[pick_c]):
					pick_c = ci
			cs[k] = pick_c
			freq[pick_c] += 1

	var max_f := 0
	var dom_c := 0
	var unique := 0
	for ci in range(CardCatalog.NUM_GEMS):
		if freq[ci] > 0:
			unique += 1
		if freq[ci] > max_f:
			max_f = freq[ci]
			dom_c = ci

	var pure := max_f == line_len
	var near_pure := max_f == line_len - 1
	var quad := unique == CardCatalog.NUM_GEMS
	var per_block := 40.0 if pure else (30.0 if quad else 20.0)
	var factor := 1.0

	if int(g.get("spot_gem", -1)) == dom_c:
		g["spot_hits"] = int(g["spot_hits"]) + 1
		factor *= 1.4 if int(g["pilot"]) == 5 else 1.3
	var boss := String(g["boss"])
	if boss == "Paint Chameleon":
		factor *= 0.25 if unique == 1 else 1.6
	if boss == "Cardboard Moon" and not bool(g["eclipse_lifted"]) and dom_c == int(g["dim"]):
		factor *= 0.4
	if boss == "Cardboard Moon" and not bool(g["eclipse_lifted"]) and pure:
		g["eclipse_lifted"] = true
		g["boss_counter"] = "ECLIPSE LIFTED! +800"
		g["base"] = float(g["base"]) + 800.0
	if boss == "Paint Chameleon" and quad:
		g["boss_counter"] = "PRISM BREAK! +900"
		g["base"] = float(g["base"]) + 900.0
	if (boss == "Tick-Tock Sprinter" or boss == "Freeze-Tag Clock" or boss == "Bell-Ringer Boss") and (pure or quad):
		g["boss_counter"] = "TIME SURGE! +5s"
		add_time(g, 5.0)
	if boss == "Torn-Paper Hole" and (int(g["lines"]) % 3) == 2:
		factor = 0.0
	if ln_idx < geo.size and pure:
		var royals: Array = g["royals"]
		if royals.has(dom_c):
			g["mul"] = float(g["mul"]) * 3.0
		royals.append(dom_c)

	var has_dual := false
	var has_moon := false
	for idx in l:
		if b[idx] != null:
			if int(b[idx].get("c2", -1)) >= 0 and int(b[idx].get("c2", -1)) != int(b[idx]["c"]):
				has_dual = true
			if int(b[idx].get("s", -1)) == 1:
				has_moon = true
	var e := {
		"l": l, "ln_idx": ln_idx, "n": line_len, "is_row": ln_idx < geo.size, "row": ln_idx < geo.size,
		"cs": cs, "freq": freq, "max": max_f, "top_count": max_f, "c": dom_c, "top_color": dom_c,
		"unique": unique, "distinct": unique, "factor": factor, "cm": factor,
		"raw": float(line_len) * per_block, "len": line_len, "pure": pure,
		"near_pure": near_pure, "quad": quad, "has_dual": has_dual, "has_moon": has_moon
	}
	g["lines"] = int(g["lines"]) + 1
	CardEffects.emit(g, "line", e)
	var final_cm := maxf(float(e["factor"]), float(e["cm"]))
	var line_pts := roundf(float(e["raw"]) * final_cm)
	g["prev_line_color"] = dom_c
	g["prev_line_idx"] = ln_idx
	g["prev_line_bonus"] = final_cm
	g["last_line"] = line_pts
	g["base"] = float(g["base"]) + line_pts
	var pat_lbl := ("ALL %s" % CardCatalog.COLORS[dom_c].to_upper()) if pure else ("ALL 4 COLORS" if quad else "LINE")
	g["patterns"].append([pat_lbl, (per_block / 20.0) * float(e["factor"])])
	for idx in l:
		g["line_cells"][idx] = true
	g["clear_lines"].append({"cells": l, "kind": "pure" if pure else ("quad" if quad else "norm")})
	g["prev"] = e
	hit(g, l)

static func apply_move(g: Dictionary, k: int, x: int, y: int) -> bool:
	var geo := BoardGeo.get_board(int(g["board"]))
	var tray: Array = g["tray"]
	if k < 0 or k >= tray.size():
		return false
	var p: Variant = tray[k]
	if not is_valid(g, p, x, y):
		return false

	var p_arr: Array = p
	var pos: Array[int] = []
	for a in p_arr:
		pos.append(x + int(a["x"]) + geo.size * (y + int(a["y"])))
	var e := {
		"p": p_arr, "pos": pos, "k": k, "x": x, "y": y,
		"n": p_arr.size(), "w": Pieces.piece_width(p_arr), "h": Pieces.piece_height(p_arr)
	}
	# Reset per-move accumulators
	g["base"] = 0.0
	g["mul"] = 1.0
	g["extra"] = 0.0
	g["hits"] = 0
	g["joins"] = 0
	g["pure_joins"] = 0
	g["dual_joins"] = 0
	g["queue"] = []
	g["seen"] = {}
	g["line_cells"] = {}
	g["tally"] = {}
	g["cold"] = {}
	g["lit"] = []
	g["steps"] = []
	g["gone"] = []
	g["patterns"] = []
	g["clear_lines"] = []
	g["royals"] = []
	g["gain"] = 0.0
	g["rocket_row"] = -1
	g["beam"] = -1
	g["bolt_cols"] = []
	g["slashes"] = []
	g["matches"] = 0
	g["moon"] = false
	g["star_hit"] = false
	g["deflected"] = false
	g["boss_counter"] = ""
	g["vault_cracked"] = false
	g["conduit_fired"] = false
	g["frost_broken"] = 0
	g["phase2_now"] = false
	g["event_fired"] = ""
	g["all_clear"] = false
	g["card_popups"] = []

	g["moves"] = int(g["moves"]) + 1
	if int(g["mode"]) == 1 or int(g["mode"]) == 3:
		g["left"] = int(g["left"]) - 1
	tray[k] = null
	CardEffects.emit(g, "before", e)

	var b: Array = g["b"]
	var warp_pads: Array = g["warp_pads"]
	for j in range(pos.size()):
		var idx := pos[j]
		var a: Dictionary = p_arr[j].duplicate(true)
		var existing: Variant = b[idx]
		if existing != null and int(a.get("h", 0)) > 0 and absi(int(a["h"]) - int(existing.get("h", 0))) == 2:
			a["h"] = 0
			g["joins"] = int(g["joins"]) + 1
			a["other"] = existing
			a["join_h"] = int(p_arr[j]["h"])
			if int(a["c"]) == int(existing["c"]):
				g["pure_joins"] = int(g["pure_joins"]) + 1
				g["base"] = float(g["base"]) + 140.0
				g["mul"] = float(g["mul"]) * 1.35
			else:
				g["dual_joins"] = int(g["dual_joins"]) + 1
				a["c2"] = int(existing["c"])
				g["base"] = float(g["base"]) + 95.0
			if int(g["pilot"]) == 3:
				g["base"] = float(g["base"]) + 100.0
			if int(a["s"]) < 0:
				a["s"] = int(existing["s"])
				a["other"]["s"] = -1
		b[idx] = a
		g["base"] = float(g["base"]) + (5.0 if int(a.get("h", 0)) > 0 else 10.0)
		if warp_pads.size() == 2:
			var wi := warp_pads.find(idx)
			if wi >= 0:
				var partner := int(warp_pads[1 - wi])
				if b[partner] != null:
					b[partner]["c"] = int(a["c"])
		for nb in geo.near[idx]:
			if b[nb] != null and (int(b[nb]["c"]) == int(a["c"]) or int(b[nb].get("c2", -1)) == int(a["c"])):
				g["base"] = float(g["base"]) + 5.0
				g["matches"] = int(g["matches"]) + 1

	g["ghost"] = false
	if String(g["boss"]) == "Papier-Mâché Planet":
		g["base"] = float(g["base"]) * (0.5 if p_arr.size() < 4 else 2.0)
	CardEffects.emit(g, "place", e)

	# Check completed rows & columns
	var full: Array[int] = []
	for ln in range(geo.lines.size()):
		var l: PackedInt32Array = geo.lines[ln]
		if l.size() < 4:
			continue
		var ok := true
		for idx in l:
			if b[idx] == null or int(b[idx].get("h", 0)) != 0:
				ok = false
				break
		if ok:
			full.append(ln)
	g["multi"] = full.size()

	if full.size() > 0:
		g["combo"] = int(g["combo"]) + 1
		if int(g["combo"]) > int(g.get("best_combo", 0)):
			g["best_combo"] = int(g["combo"])
		g["dry"] = 0
		for ln in full:
			clear_line(g, geo.lines[ln], ln)
		var multi_boost := 1.0 + 0.5 * float(full.size() - 1)
		var combo_boost := 1.0 + 0.25 * float(int(g["combo"]) - 1)
		var pilot_boost := 1.2 if (int(g["pilot"]) == 1 and full.size() >= 2) else 1.0
		g["mul"] = float(g["mul"]) * multi_boost * combo_boost * pilot_boost
		if String(g["boss"]) == "Papier-Mâché Planet" and full.size() >= 2:
			g["boss_counter"] = "GRAVITY SLINGSHOT! +800"
			g["base"] = float(g["base"]) + 800.0
		if String(g["boss"]) == "Wind-Up Alarm Clock" and int(g["combo"]) >= 3 and (int(g["combo"]) % 3) == 0:
			g["left"] = int(g["left"]) + 2
			g["boss_counter"] = "TIME LOOP! +2 MOVES"
		CardEffects.emit(g, "clear", e)
		g["charge"] = mini(3, int(g["charge"]) + full.size())
	else:
		g["dry"] = int(g["dry"]) + 1
		if not bool(g.get("shield", false)):
			g["combo"] = 0
		g["shield"] = false
		CardEffects.emit(g, "miss", e)

	if int(g.get("armed", 0)) > 0:
		var armed_kind := int(g["armed"])
		g["armed"] = 0
		g["charge"] = 0
		# Map armed token (1 = Cardboard Rocket row blast s=15, 2 = Toy UFO column beam s=32)
		var armed_s := 15 if armed_kind == 1 else (32 if armed_kind == 2 else armed_kind)
		var origin := pos[0]
		if b[origin] != null:
			trigger_special(g, origin, {"c": int(b[origin]["c"]), "s": armed_s})

	# Process blast queue (index-based loop so chain hits append safely)
	var qi := 0
	var queue: Array = g["queue"]
	var armor: Dictionary = g["armor"]
	while qi < queue.size():
		var idx := int(queue[qi])
		qi += 1
		var a: Variant = b[idx]
		if a == null:
			continue
		if String(g["boss"]) == "Paper-Ball Tosser" and idx == int(g["meteor_target"]):
			g["deflected"] = true
			g["boss_counter"] = "METEOR DEFLECTED! +1,000"
			g["base"] = float(g["base"]) + 1000.0
			g["meteor_target"] = -1
		if armor.has(idx):
			armor.erase(idx)
			b[idx]["h"] = 1
			g["frost_broken"] = int(g["frost_broken"]) + 1
			if int(g["pilot"]) == 4:
				g["base"] = float(g["base"]) + 150.0
				if int(g["mode"]) == 2:
					add_freeze(g, 1.5)
			if String(g["boss"]) == "Fridge-Box Monster" and int(g["frost_broken"]) == 2:
				var extra_keys := armor.keys().slice(0, 3)
				for fi in extra_keys:
					armor.erase(fi)
					if b[int(fi)] != null:
						b[int(fi)]["h"] = 1
				g["boss_counter"] = "ICEBREAK! +750"
				g["base"] = float(g["base"]) + 750.0
			continue
		if g["star_tiles"].has(idx):
			g["star_hit"] = true
			g["base"] = float(g["base"]) + 120.0
			g["mul"] = float(g["mul"]) * 1.5
		if g["conduit_tiles"].has(idx):
			g["conduit_fired"] = true
			g["bolt_cols"].append(geo.gx(idx))
			hit(g, geo.lines[geo.size + geo.gx(idx)])
		if g["vault_tiles"].has(idx):
			g["vault_tiles"].erase(idx)
			g["cash"] = int(g["cash"]) + 1
			g["vault_cracked"] = true
			g["base"] = float(g["base"]) + 200.0
		b[idx] = null
		g["gone"].append([idx, int(a["c"]), int(a["s"])])
		g["total_blocks_cleared"] = int(g.get("total_blocks_cleared", 0)) + 1
		if not g["line_cells"].has(idx):
			g["base"] = float(g["base"]) + (40.0 if g["cold"].has(idx) else 20.0)
		elif g["cold"].has(idx):
			g["base"] = float(g["base"]) + 20.0
		if int(a["s"]) >= 0:
			trigger_special(g, idx, a)
		if a.has("other") and int(a["other"]["s"]) >= 0:
			trigger_special(g, idx, a["other"])

	if not g["gone"].is_empty() and occupied(g).is_empty():
		g["all_clear"] = true
		g["base"] = float(g["base"]) + 1500.0
	if int(g["hits"]) > 1:
		g["mul"] = float(g["mul"]) * (1.0 + 0.15 * float(int(g["hits"]) - 1))
		if String(g["boss"]) == "Torn-Paper Hole":
			g["boss_counter"] = "HAWKING BURST! +900"
			g["base"] = float(g["base"]) + 900.0

	CardEffects.emit(g, "end", e)

	# Refill tray when all 3 coasters are empty
	var any_tray := false
	for slot in tray:
		if slot != null:
			any_tray = true
			break
	if not any_tray:
		if String(g["boss"]) == "Paper-Ball Tosser":
			var mt := int(g["meteor_target"])
			if mt < 0 or b[mt] != null:
				mt = CardCatalog.pick_int(g, geo.active)
			if mt >= 0 and b[mt] == null:
				b[mt] = make_tile(g, CardCatalog.rnd(g, CardCatalog.NUM_GEMS))
			pick_meteor_target(g)
		deal(g)

	if not String(g["boss_counter"]).is_empty():
		g["boss_counters_hit"] = int(g["boss_counters_hit"]) + 1
		if bool(g["phase2"]):
			g["base"] = float(g["base"]) + 450.0

	# Dynamic Board Events every 4 moves
	var ev := String(g["event"])
	if not ev.is_empty() and int(g["moves"]) > 0 and (int(g["moves"]) % 4) == 0:
		_trigger_board_event(g, geo, ev)

	# Compute final move points (64-bit int safe across all 10+ stages)
	var scale_v := int(g["scale"])
	var pts := maxi(1, int(round(float(g["base"]) * (float(g["mul"]) + float(g["extra"]))))) * scale_v
	g["points"] = pts
	g["score"] = int(g["score"]) + pts
	if pts > int(g["best_move"]):
		g["best_move"] = pts
	g["last_move"] = float(g["elapsed"])
	if int(g["multi"]) > 0:
		g["last_clear"] = float(g["elapsed"])

	# Boss Finale Phase 2 Overdrive at 50% target
	if not String(g["boss"]).is_empty() and not bool(g["phase2"]) and ((int(g["level"]) % 10) == 0 or (int(g["mode"]) == 3 and int(g["level"]) == 5)):
		var tgt := int(g.get("target", 0))
		if tgt > 0 and int(g["score"]) * 2 >= tgt:
			g["phase2"] = true
			g["phase2_now"] = true
			var pr := {"r": CardCatalog.hash_str("%d|p2" % int(g["r"]))}
			var open_cells: Array = []
			for i in geo.active:
				if b[i] == null:
					open_cells.append(i)
			if not open_cells.is_empty():
				var i1: int = CardCatalog.pick(pr, open_cells)
				g["star_tiles"].append(i1)
				open_cells.erase(i1)
			if not open_cells.is_empty():
				var i2: int = CardCatalog.pick(pr, open_cells)
				g["conduit_tiles"].append(i2)

	sync_active_layer(g)
	return true

static func _trigger_board_event(g: Dictionary, geo: BoardGeo, ev: String) -> void:
	var b: Array = g["b"]
	var armor: Dictionary = g["armor"]
	if ev == "Solar Wind":
		var rows: Array = []
		for ry in range(geo.size):
			var row: PackedInt32Array = geo.lines[ry]
			var has_blk := false
			var has_emp := false
			for i in row:
				if b[i] != null and not armor.has(i): has_blk = true
				elif b[i] == null: has_emp = true
			if has_blk and has_emp:
				rows.append(row)
		if not rows.is_empty():
			var row: PackedInt32Array = CardCatalog.pick(g, rows)
			for k in range(row.size() - 2, -1, -1):
				var a := row[k]
				var bn := row[k + 1]
				if b[a] != null and not armor.has(a) and b[bn] == null:
					b[bn] = b[a]
					b[a] = null
			g["event_fired"] = "SOLAR WIND SHIFT!"
	elif ev == "Crystal Bloom":
		var open_cells: Array = []
		for i in geo.active:
			if b[i] == null and not g["star_tiles"].has(i) and not g["conduit_tiles"].has(i) and not g["vault_tiles"].has(i):
				open_cells.append(i)
		if not open_cells.is_empty():
			var idx: int = CardCatalog.pick(g, open_cells)
			if CardCatalog.rnd(g, 2) == 0:
				g["star_tiles"].append(idx)
			else:
				g["conduit_tiles"].append(idx)
			g["event_fired"] = "CRYSTAL BLOOM!"
	elif ev == "Gravity Pull":
		var moved := 0
		for y0 in range(geo.size - 2, -1, -1):
			for x0 in range(geo.size):
				if moved >= 5:
					break
				var a := y0 * geo.size + x0
				var bn := (y0 + 1) * geo.size + x0
				if geo.mask[a] == 1 and geo.mask[bn] == 1 and b[a] != null and not armor.has(a) and b[bn] == null:
					b[bn] = b[a]
					b[a] = null
					moved += 1
		if moved > 0:
			g["event_fired"] = "GRAVITY PULL!"

static func use_wild_spark(g: Dictionary) -> int:
	if int(g.get("wild_sparks", 0)) <= 0:
		return 0
	var geo := BoardGeo.get_board(int(g["board"]))
	var b: Array = g["b"]
	var plain: Array[int] = []
	for i in geo.active:
		if b[i] != null and int(b[i].get("s", -1)) < 0:
			plain.append(i)
	if plain.is_empty():
		return 0
	var count := maxi(1, int(ceil(float(plain.size()) * 0.20)))
	var changed := 0
	for _k in range(count):
		if plain.is_empty():
			break
		var pick_i := CardCatalog.rnd(g, plain.size())
		var idx := plain[pick_i]
		plain.remove_at(pick_i)
		b[idx]["s"] = CardCatalog.rnd(g, CardCatalog.SPECIAL_NAMES.size())
		changed += 1
	g["wild_sparks"] = int(g["wild_sparks"]) - 1
	sync_active_layer(g)
	return changed

static func use_mirror_tray(g: Dictionary, slot: int) -> bool:
	if not bool(g.get("can_mirror", false)) or bool(g.get("mirror_used", false)):
		return false
	var tray: Array = g.get("tray", [])
	if slot < 0 or slot >= tray.size() or tray[slot] == null:
		return false
	tray[slot] = Pieces.mirror_piece(tray[slot])
	g["mirror_used"] = true
	return true
