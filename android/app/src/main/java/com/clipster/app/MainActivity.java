package com.clipster.app;

import android.content.Intent;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.activity.EdgeToEdge;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private ActivityResultLauncher<Intent> socialLoginLauncher;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        socialLoginLauncher = registerForActivityResult(
            new ActivityResultContracts.StartActivityForResult(),
            result -> {
                boolean loggedIn = false;
                String platform = "";
                if (result.getData() != null) {
                    loggedIn = result.getData().getBooleanExtra(SocialBrowserActivity.EXTRA_LOGGED_IN, false);
                    String p = result.getData().getStringExtra(SocialBrowserActivity.EXTRA_PLATFORM);
                    if (p != null) platform = p;
                }
                final boolean finalLoggedIn = loggedIn;
                final String finalPlatform = platform;
                WebView wv = getBridge().getWebView();
                if (wv != null) {
                    wv.post(() -> wv.evaluateJavascript(
                        "window.onSocialLoginResult && window.onSocialLoginResult(" + finalLoggedIn + ", '" + finalPlatform + "');",
                        null
                    ));
                }
            }
        );

        WebView webView = getBridge().getWebView();
        if (webView != null) {
            webView.addJavascriptInterface(new Object() {
                @JavascriptInterface
                public void openSocialLogin(String platform, String loginUrl) {
                    runOnUiThread(() -> {
                        Intent intent = new Intent(MainActivity.this, SocialBrowserActivity.class);
                        intent.putExtra(SocialBrowserActivity.EXTRA_PLATFORM, platform);
                        intent.putExtra(SocialBrowserActivity.EXTRA_LOGIN_URL, loginUrl);
                        socialLoginLauncher.launch(intent);
                    });
                }
            }, "ClipsterNative");
        }
    }
}
