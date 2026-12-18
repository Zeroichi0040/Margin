package io.zeroichi.margin;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.WindowManager;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private static final int SAVE=41, PICK=42, MAX=12*1024*1024;
    private WebView app;
    private boolean exportPending;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        exportPending=state!=null && state.getBoolean("exportPending",false);
        if(!exportPending) backupBuffer().delete();
        getWindow().setStatusBarColor(Color.rgb(19,20,23));
        getWindow().setNavigationBarColor(Color.rgb(19,20,23));
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        app=new WebView(this);
        app.setBackgroundColor(Color.rgb(19,20,23));
        WebSettings settings=app.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        app.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView web, WebResourceRequest request) {return true;}
            @Override public boolean shouldOverrideUrlLoading(WebView web, String url) {return true;}
        });
        app.addJavascriptInterface(new Bridge(),"MarginAndroid");
        setContentView(app);
        try(InputStream file=getAssets().open("app.html"); ByteArrayOutputStream bytes=new ByteArrayOutputStream()) {
            pump(file,bytes);
            app.loadDataWithBaseURL("https://margin.invalid/",new String(bytes.toByteArray(),StandardCharsets.UTF_8),"text/html","UTF-8",null);
        }catch(Exception e){toast("Margin could not open its bundled screen.");}
    }
    private File backupBuffer(){return new File(getCacheDir(),"pending-margin-backup.json");}
    private void toast(String text){Toast.makeText(this,text,Toast.LENGTH_SHORT).show();}
    private static void pump(InputStream in,OutputStream out) throws java.io.IOException {
        byte[] b=new byte[8192]; int n;
        while((n=in.read(b))!=-1) out.write(b,0,n);
    }
    private final class Bridge {
        @JavascriptInterface public void copy(String text) {
            if(text==null || text.length()>2000000)return;
            runOnUiThread(()->{
                try {
                    ClipboardManager clipboard=(ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
                    if(clipboard==null)throw new IllegalStateException();
                    ClipData entry=ClipData.newPlainText("Margin",text);
                    if(android.os.Build.VERSION.SDK_INT>=33){
                        android.os.PersistableBundle extras=new android.os.PersistableBundle();
                        extras.putBoolean("android.content.extra.IS_SENSITIVE",true);
                        entry.getDescription().setExtras(extras);
                    }
                    clipboard.setPrimaryClip(entry);
                } catch(RuntimeException e){toast("Couldn’t use the clipboard.");}
            });
        }
        @JavascriptInterface public void openChat() {
            runOnUiThread(()->{
                try {
                    Intent home=new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).setPackage("com.openai.chatgpt");
                    startActivity(home);
                }catch(RuntimeException unused){
                    try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://chatgpt.com/")));}
                    catch(RuntimeException error){toast("No ChatGPT app or browser could be opened.");}
                }
            });
        }
        // Old bundles cannot supply a recipient. Never guess one.
        @JavascriptInterface public void emailDot(String text) {
            runOnUiThread(()->toast("Configure Dot in Saves and use Draft to Dot."));
        }
        @JavascriptInterface public void draftDot(String recipient, String text) {
            if (recipient == null || recipient.length() > 254 ||
                    !recipient.matches("(?i)[a-z0-9_+-]+(?:[.][a-z0-9_+-]+)*@[a-z0-9-]+(?:[.][a-z0-9-]+)+") ||
                    text == null || text.trim().isEmpty() || text.length() > 160000) {
                runOnUiThread(()->toast("Check the address or copy the packet manually."));
                return;
            }
            runOnUiThread(()->{
                Uri message = Uri.parse("mailto:" + Uri.encode(recipient, "@")
                        + "?subject=Margin%20roleplay&body=" + Uri.encode(text));
                try { startActivity(new Intent(Intent.ACTION_SENDTO, message)); }
                catch (RuntimeException failure) { toast("No email composer opened. Copy the prompt instead."); }
            });
        }
        @JavascriptInterface public void importData() {
            runOnUiThread(()->{
                Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json");
                try{startActivityForResult(pick,PICK);}
                catch(RuntimeException e){toast("Couldn’t open a file picker. Paste the backup JSON instead.");}
            });
        }
        @JavascriptInterface public void exportData(String text) {
            if(text==null||text.length()>MAX) return;
            runOnUiThread(()->{
                if(exportPending)return;
                try(FileOutputStream out=new FileOutputStream(backupBuffer())){
                    byte[] payload=text.getBytes(StandardCharsets.UTF_8);
                    if(payload.length>MAX)throw new IllegalArgumentException();
                    out.write(payload);
                    exportPending=true;
                    Intent create=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                          .setType("application/json").putExtra(Intent.EXTRA_TITLE,"Margin-backup.json");
                    startActivityForResult(create,SAVE);
                }catch(Exception failure){exportPending=false;backupBuffer().delete();toast("Backup not saved.");}
            });
        }
    }
    @Override protected void onSaveInstanceState(Bundle out){out.putBoolean("exportPending",exportPending);super.onSaveInstanceState(out);}
    @Override protected void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        final Uri uri=(result==RESULT_OK&&data!=null)?data.getData():null;
        if(request==PICK){
            if(uri==null)return;
            new Thread(()->{
                try(InputStream in=getContentResolver().openInputStream(uri);ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
                    if(in==null)throw new IllegalStateException();
                    byte[] buffer=new byte[8192];int n;
                    while((n=in.read(buffer))!=-1){
                        if(bytes.size()+n>MAX)throw new IllegalArgumentException();
                        bytes.write(buffer,0,n);
                    }
                    final String dataText=StandardCharsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(bytes.toByteArray())).toString();
                    runOnUiThread(()->app.evaluateJavascript("window.MarginImport("+JSONObject.quote(dataText)+")",null));
                }catch(Exception e){runOnUiThread(()->toast("Couldn’t open that backup."));}
            }).start();
            return;
        }
        if(request!=SAVE)return;
        exportPending=false;
        try{
            if(uri==null)return;
            try(FileInputStream in=new FileInputStream(backupBuffer());OutputStream out=getContentResolver().openOutputStream(uri,"w")){
                if(out==null) throw new IllegalStateException();
                pump(in,out);
            }
            toast("Backup saved.");
        }catch(Exception failure){toast("Backup not saved.");}
        finally{backupBuffer().delete();}
    }
}
