package ro.spm.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;

/** Offline WebView for the same assets served by the website. No network permission. */
public final class MainActivity extends Activity {
    private static final String HOST = "spm.invalid";
    private static final String SUPPORT_PAGE = "https://github.com/roberttraiangeorgescu-web/SPM/issues";
    private WebView web;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout content = new FrameLayout(this);
        content.setBackgroundColor(0xff191c19);
        web = new WebView(this);
        web.setBackgroundColor(0xff191c19);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setSupportMultipleWindows(false);
        web.addJavascriptInterface(new Share(), "SPMAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (isLocal(uri)) return false;
                if (request.isForMainFrame() && request.hasGesture() && SUPPORT_PAGE.equals(uri.toString())) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (ActivityNotFoundException ignored) {
                        android.widget.Toast.makeText(MainActivity.this, SUPPORT_PAGE,
                                android.widget.Toast.LENGTH_LONG).show();
                    }
                }
                return true;
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String path = uri.getPath();
                if (isLocal(uri) && path != null && !path.contains("..") && "GET".equals(request.getMethod())) {
                    String asset = path.equals("/") ? "index.html" : path.substring(1);
                    String type = mime(asset);
                    if (type != null) {
                        try {
                            InputStream stream = getAssets().open(asset);
                            return new WebResourceResponse(type, type.startsWith("text/") || type.contains("json") ? "UTF-8" : null, stream);
                        } catch (IOException ignored) {
                            // Return a local 404 when an asset is absent.
                        }
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                        Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
        });
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            content.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets bars = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            });
            getWindow().setDecorFitsSystemWindows(false);
        }
        getWindow().setStatusBarColor(0xff191c19);
        getWindow().setNavigationBarColor(0xff191c19);
        content.addView(web);
        setContentView(content);
        if (android.os.Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::navigateBack);
        }
        if (state == null || web.restoreState(state) == null) web.loadUrl("https://" + HOST + "/");
    }

    private static boolean isLocal(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getEncodedAuthority());
    }

    private static String mime(String filename) {
        if (filename.endsWith(".html")) return "text/html";
        if (filename.endsWith(".js")) return "text/javascript";
        if (filename.endsWith(".css")) return "text/css";
        if (filename.endsWith(".webmanifest")) return "application/manifest+json";
        if (filename.endsWith(".png")) return "image/png";
        if (filename.endsWith(".webp")) return "image/webp";
        if (filename.endsWith(".ttf")) return "font/ttf";
        return null;
    }

    private final class Share {
        @JavascriptInterface public void shareText(String summary, String language) {
            if (summary == null || summary.length() > 1024) return;
            runOnUiThread(() -> {
                Intent intent = new Intent(Intent.ACTION_SEND).setType("text/plain");
                intent.putExtra(Intent.EXTRA_TEXT, summary);
                startActivity(Intent.createChooser(intent, "ro".equals(language) ? "Distribuie rezumatul" : "Share summary"));
            });
        }
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        web.saveState(state);
    }

    @Override public void onBackPressed() { navigateBack(); }

    private void navigateBack() {
        web.evaluateJavascript("window.spmDismissDialog && window.spmDismissDialog()", result -> {
            if ("true".equals(result)) return;
            if (web.canGoBack()) web.goBack();
            else finish();
        });
    }
}
