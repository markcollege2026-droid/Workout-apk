package app.forge.workout;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;

public final class RecoveryActivity extends Activity {
    private static final int SAVE_ZIP = 730;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private TextView status;
    private Button export;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        int margin = (int)(24 * getResources().getDisplayMetrics().density);
        panel.setPadding(margin, margin, margin, margin);
        panel.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                view.setPadding(margin + bars.left, margin + bars.top, margin + bars.right, margin + bars.bottom);
            } else {
                view.setPadding(margin + insets.getSystemWindowInsetLeft(), margin + insets.getSystemWindowInsetTop(),
                        margin + insets.getSystemWindowInsetRight(), margin + insets.getSystemWindowInsetBottom());
            }
            return insets;
        });
        TextView heading = new TextView(this);
        heading.setText("Forge Recovery");
        heading.setTextSize(26);
        panel.addView(heading);
        status = new TextView(this);
        status.setText("Save both workout workspaces and a database snapshot. This temporary build does not start Forge, restore workouts, or write to the original database. Choose Downloads or another private location for the ZIP.");
        status.setTextSize(16);
        status.setPadding(0, margin, 0, margin);
        panel.addView(status);
        export = new Button(this);
        export.setText("Export recovery ZIP");
        export.setOnClickListener(view -> pickDestination());
        panel.addView(export);
        setContentView(panel);
    }

    private void pickDestination() {
        String stamp = DateTimeFormatter.ofPattern("uuuuMMdd-HHmmss-SSS'Z'").withZone(ZoneOffset.UTC).format(Instant.now());
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType("application/zip").putExtra(Intent.EXTRA_TITLE, "Forge-Recovery-" + stamp + ".zip");
        try { startActivityForResult(intent, SAVE_ZIP); }
        catch (Exception e) { status.setText("Cannot open the Android file picker: " + RecoveryExport.failure(e)); }
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != SAVE_ZIP || result != RESULT_OK || data == null) return;
        Uri target = data.getData();
        if (target == null || !"content".equals(target.getScheme())) {
            status.setText("No Android document destination was selected.");
            return;
        }
        export.setEnabled(false);
        status.setText("Preparing recovery ZIP. Keep this screen open until it finishes…");
        // getDatabasePath may create the databases directory on some Android versions. Resolve its
        // default credential-protected location without asking Android to create anything there.
        Path source = new File(new File(getApplicationInfo().dataDir, "databases"), RecoveryExport.DATABASE).toPath();
        executor.execute(() -> {
            File stage = null;
            String message;
            try {
                stage = Files.createTempDirectory(getCacheDir().toPath(), "forge-recovery-").toFile();
                Path zip = RecoveryExport.prepare(source, stage.toPath(), new RecoveryValidator(this), Build.VERSION.SDK_INT);
                try (OutputStream out = getContentResolver().openOutputStream(target, "wt")) {
                    if (out == null) throw new IOException("Could not open the selected document");
                    Files.copy(zip, out);
                }
                message = "Recovery ZIP saved. Read recovery-report.json to see which rows and snapshot were extracted. The original database was not changed.";
            } catch (Exception e) {
                message = "Export failed: " + RecoveryExport.failure(e) + ". The destination may contain an incomplete file. The original database was not changed.";
            } finally {
                if (stage != null) RecoveryExport.discard(stage);
            }
            String text = message;
            runOnUiThread(() -> { if (!isDestroyed()) { status.setText(text); export.setEnabled(true); } });
        });
    }

    @Override protected void onDestroy() { executor.shutdown(); super.onDestroy(); }
}
