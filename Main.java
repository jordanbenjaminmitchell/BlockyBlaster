package studio.orbit.blockyblaster;
import android.app.Activity;
import android.os.*;
import android.webkit.*;
import android.speech.tts.*;
public class Main extends Activity {
 WebView w; TextToSpeech t; boolean ready;
 void js(String s){runOnUiThread(()->{if(w!=null)w.evaluateJavascript(s,null);});}
 public class VoiceBridge {
  @JavascriptInterface public void buzz(int ms){((Vibrator)getSystemService(VIBRATOR_SERVICE)).vibrate(VibrationEffect.createOneShot(Math.min(90,Math.max(1,ms)),-1));}
  @JavascriptInterface public void stop(){runOnUiThread(()->t.stop());}
  @JavascriptInterface public void speak(String s,float volume,int id){runOnUiThread(()->{
   Bundle b=new Bundle();b.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME,volume);
   if(!ready||t.speak(s,TextToSpeech.QUEUE_FLUSH,b,""+id)<0)js("speechDone("+id+",true)");
  });}
 }
 Voice pickBestVoice(java.util.Set<Voice> voices){
  Voice best=null; int bestScore=-9999;
  if(voices==null)return null;
  for(Voice v:voices){
   if(v.getLocale()==null||!"en".equalsIgnoreCase(v.getLocale().getLanguage()))continue;
   int score=v.getQuality();
   if("US".equalsIgnoreCase(v.getLocale().getCountry()))score+=120;
   if(!v.isNetworkConnectionRequired())score+=80;
   String n=v.getName().toLowerCase(java.util.Locale.US);
   if(n.contains("tpf")||n.contains("iob")||n.contains("iol")||n.contains("sfg")||n.contains("neural")||n.contains("wavenet")||n.contains("natural"))score+=250;
   if(n.contains("local")&&v.getQuality()>=Voice.QUALITY_HIGH)score+=90;
   if(v.getLatency()<=Voice.LATENCY_NORMAL)score+=30;
   if(score>bestScore){bestScore=score;best=v;}
  }
  return best;
 }
 public void onCreate(Bundle b){
  super.onCreate(b);
  w=new WebView(this);w.setBackgroundColor(0xff100933);
  w.setOnApplyWindowInsetsListener((v,i)->{v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i.consumeSystemWindowInsets();});
  setContentView(w);
  t=new TextToSpeech(this,status->{
   if(status!=0)return;
   t.setLanguage(java.util.Locale.US);
   Voice best=pickBestVoice(t.getVoices());
   if(best!=null)t.setVoice(best);
   t.setSpeechRate(1.04f);
   t.setPitch(1.03f);
   t.setOnUtteranceProgressListener(new UtteranceProgressListener(){
    public void onStart(String id){}
    public void onDone(String id){js("speechDone("+id+")");}
    public void onError(String id){js("speechDone("+id+",true)");}
   });ready=true;
  });
  w.setWebViewClient(new WebViewClient(){public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}});
  WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  w.addJavascriptInterface(new VoiceBridge(),"Android");w.loadUrl("file:///android_asset/index.html");
 }
 public void onBackPressed(){js("back()");}
 protected void onPause(){js("suspendGame()");t.stop();w.onPause();super.onPause();}
 protected void onResume(){super.onResume();w.onResume();}
 protected void onDestroy(){t.shutdown();w.destroy();w=null;super.onDestroy();}
}
