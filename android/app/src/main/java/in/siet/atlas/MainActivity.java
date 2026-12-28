package in.siet.atlas;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import androidx.webkit.WebViewAssetLoader;

public class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private WebView web;
    private GeolocationPermissions.Callback location;
    private String source;
    private PermissionRequest video;
    private ValueCallback<Uri[]> picker;
    private boolean allowed(String p){return checkSelfPermission(p)==PackageManager.PERMISSION_GRANTED;}
    private boolean trusted(String url){return ORIGIN.equals(url)|| (ORIGIN+"/").equals(url);}
    private void sendLocation(){
        if(location!=null)location.invoke(source,allowed(Manifest.permission.ACCESS_COARSE_LOCATION)||allowed(Manifest.permission.ACCESS_FINE_LOCATION),false);
        location=null;
    }
    private void sendVideo(){
        if(video==null)return;
        if(allowed(Manifest.permission.CAMERA))video.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
        else video.deny();
        video=null;
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        web=new WebView(this);
        web.setOnApplyWindowInsetsListener((v,w)->{
            v.setPadding(w.getSystemWindowInsetLeft(),w.getSystemWindowInsetTop(),w.getSystemWindowInsetRight(),w.getSystemWindowInsetBottom());
            return w;
        });
        setContentView(web);
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setGeolocationEnabled(true);
        s.setAllowFileAccess(false);s.setAllowContentAccess(false);
        WebViewAssetLoader loader=new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
                return loader.shouldInterceptRequest(r.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req){
                Uri u=req.getUrl();
                if(req.isForMainFrame()&&ORIGIN.equals(u.getScheme()+"://"+u.getAuthority())&&"/assets/index.html".equals(u.getEncodedPath()))return false;
                if(req.isForMainFrame()&&req.hasGesture()&&("https".equals(u.getScheme())||"tel".equals(u.getScheme())||"mailto".equals(u.getScheme()))){
                    try{startActivity(new Intent("tel".equals(u.getScheme())?Intent.ACTION_DIAL:Intent.ACTION_VIEW,u));}
                    catch(android.content.ActivityNotFoundException ignored){}
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onGeolocationPermissionsShowPrompt(String origin,GeolocationPermissions.Callback cb){
                if(!trusted(origin)||location!=null){cb.invoke(origin,false,false);return;}
                source=origin;location=cb;
                if(allowed(Manifest.permission.ACCESS_FINE_LOCATION)||allowed(Manifest.permission.ACCESS_COARSE_LOCATION))sendLocation();
                else requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,Manifest.permission.ACCESS_COARSE_LOCATION},1);
            }
            @Override public void onGeolocationPermissionsHidePrompt(){location=null;source=null;}
            @Override public void onPermissionRequest(PermissionRequest p){
                if(!trusted(p.getOrigin().toString())||video!=null||!java.util.Arrays.asList(p.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)){p.deny();return;}
                video=p;
                if(allowed(Manifest.permission.CAMERA))sendVideo();
                else requestPermissions(new String[]{Manifest.permission.CAMERA},2);
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest p){if(video==p)video=null;}
            @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams p){
                if(picker!=null)picker.onReceiveValue(null);
                picker=cb;
                try{startActivityForResult(p.createIntent(),3);return true;}
                catch(Exception e){picker=null;return false;}
            }
        });
        web.loadUrl(ORIGIN+"/assets/index.html");
    }
    @Override public void onRequestPermissionsResult(int n,String[] permissions,int[] result){
        super.onRequestPermissionsResult(n,permissions,result);
        if(n==1)sendLocation();if(n==2)sendVideo();
    }
    @Override protected void onActivityResult(int n,int result,Intent i){
        super.onActivityResult(n,result,i);
        if(n==3&&picker!=null){picker.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,i));picker=null;}
    }
    @Override public void onBackPressed(){
        if(web.canGoBack())web.goBack();
        else super.onBackPressed();
    }
    @Override protected void onPause(){web.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();web.onResume();}
    @Override protected void onDestroy(){web.destroy();super.onDestroy();}
}
