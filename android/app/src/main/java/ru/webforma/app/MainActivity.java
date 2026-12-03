package ru.webforma.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

public class MainActivity extends Activity {
    private static final String HOME = "https://webforma-site.ikoryabochkin.workers.dev/";
    private WebView webView;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(16,17,15));
        getWindow().setNavigationBarColor(Color.rgb(16,17,15));

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.rgb(16,17,15));

        LinearLayout bar = new LinearLayout(this);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(dp(18), dp(8), dp(12), dp(8));
        bar.setBackgroundColor(Color.rgb(16,17,15));

        TextView brand = new TextView(this);
        brand.setText("ВЕБ/ФОРМА.");
        brand.setTextColor(Color.rgb(197,255,80));
        brand.setTextSize(18);
        brand.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        bar.addView(brand, new LinearLayout.LayoutParams(0, dp(44), 1));

        Button share = new Button(this);
        share.setText("Поделиться");
        share.setTextColor(Color.rgb(197,255,80));
        share.setBackgroundTintList(android.content.res.ColorStateList.valueOf(Color.rgb(35,39,29)));
        share.setOnClickListener(v -> sharePage());
        bar.addView(share);

        root.addView(bar);
        webView = new WebView(this);
        webView.setBackgroundColor(Color.rgb(16,17,15));
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setBuiltInZoomControls(false);
        settings.setAllowFileAccess(false);
        if (android.os.Build.VERSION.SDK_INT >= 26) settings.setSafeBrowsingEnabled(true);
        webView.addJavascriptInterface(this, "WebFormaNative");
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String host = uri.getHost();
                if (host != null && (host.equals("webforma-site.ikoryabochkin.workers.dev") || host.endsWith(".workers.dev"))) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                catch (Exception e) { Toast.makeText(MainActivity.this, "Не удалось открыть ссылку", Toast.LENGTH_SHORT).show(); }
                return true;
            }
        });
        root.addView(webView, new LinearLayout.LayoutParams(-1, 0, 1));
        setContentView(root);
        if (state == null) webView.loadUrl(HOME);
        else webView.restoreState(state);
    }

    private int dp(int value) { return (int)(value * getResources().getDisplayMetrics().density); }

    private void sharePage() {
        String url = webView != null ? webView.getUrl() : HOME;
        Intent send = new Intent(Intent.ACTION_SEND);
        send.setType("text/plain");
        send.putExtra(Intent.EXTRA_TEXT, "ВЕБ/ФОРМА — " + (url == null ? HOME : url));
        startActivity(Intent.createChooser(send, "Поделиться сайтом"));
    }

    @JavascriptInterface public void share() { runOnUiThread(this::sharePage); }

    @Override protected void onSaveInstanceState(Bundle out) {
        if (webView != null) webView.saveState(out);
        super.onSaveInstanceState(out);
    }

    @Override public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        if (webView != null) { webView.removeJavascriptInterface("WebFormaNative"); webView.destroy(); }
        super.onDestroy();
    }
}
