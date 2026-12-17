class_name CraftFonts
extends RefCounted

## Bundled handmade typography loaded from res://assets/fonts/ (zero fallback font usage).
## - heading: Lilita One (menu headings, bold rounded numerals, scores)
## - button:  Fredoka SemiBold (button labels, HUD labels, sticker names)
## - body:    Nunito Sans Regular/Bold (wrapped sticker descriptions, rules)
## - hand:        Patrick Hand (handwritten notebook annotations, pilot quips, pencil doodles)
## - craft_brush: Caveat Brush (hand-brushed marker ink directly on painted wood & cardboard)
## - craft_hand:  Pangolin (warm hand-printed storybook subtitles & labels)

static var heading: Font = null
static var button: Font = null
static var body: Font = null
static var body_bold: Font = null
static var hand: Font = null
static var craft_brush: Font = null
static var craft_hand: Font = null
static var _loaded: bool = false

static func _load_ttf(path: String) -> Font:
	var f := FontFile.new()
	var err := f.load_dynamic_font(path)
	if err == OK:
		return f
	var res: Variant = ResourceLoader.load(path)
	if res is Font:
		return res
	push_warning("CraftFonts: could not load %s (err %d)" % [path, err])
	return f

static func ensure_loaded() -> void:
	if _loaded:
		return
	_loaded = true
	heading = _load_ttf("res://assets/fonts/LilitaOne-Regular.ttf")
	button = _load_ttf("res://assets/fonts/Fredoka-SemiBold.ttf")
	body = _load_ttf("res://assets/fonts/NunitoSans-Regular.ttf")
	body_bold = _load_ttf("res://assets/fonts/NunitoSans-Bold.ttf")
	hand = _load_ttf("res://assets/fonts/PatrickHand-Regular.ttf")
	craft_brush = _load_ttf("res://assets/fonts/CaveatBrush-Regular.ttf")
	craft_hand = _load_ttf("res://assets/fonts/Pangolin-Regular.ttf")
