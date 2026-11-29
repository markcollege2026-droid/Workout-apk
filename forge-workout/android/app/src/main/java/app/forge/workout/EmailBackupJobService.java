package app.forge.workout;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.util.Log;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Persisted JobScheduler worker that automatically delivers queued workout target backups
 * as soon as network connectivity is available, surviving app restarts and device reboots.
 */
public final class EmailBackupJobService extends JobService {
    public static final int JOB_ID = 4102;
    private static final ExecutorService WORKER = Executors.newSingleThreadExecutor();
    private volatile boolean stopped = false;

    public static void schedulePending(Context context) {
        try {
            JobScheduler scheduler = (JobScheduler) context.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (scheduler == null) return;
            ComponentName serviceComponent = new ComponentName(context, EmailBackupJobService.class);
            JobInfo jobInfo = new JobInfo.Builder(JOB_ID, serviceComponent)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setPersisted(true)
                .setBackoffCriteria(30000L, JobInfo.BACKOFF_POLICY_EXPONENTIAL)
                .build();
            scheduler.schedule(jobInfo);
        } catch (Exception e) {
            Log.w("ForgeBackup", "Could not schedule EmailBackupJobService: " + e.getMessage());
        }
    }

    public static void reconcileOnBoot(Context context) {
        try {
            ForgeDatabase db = ForgeDatabase.get(context);
            if (db.pendingEmailBackupCount() > 0) {
                schedulePending(context);
            }
        } catch (Exception e) {
            Log.w("ForgeBackup", "Boot queue reconciliation failed: " + e.getMessage());
        }
    }

    @Override
    public boolean onStartJob(final JobParameters params) {
        stopped = false;
        final Context appCtx = getApplicationContext();
        WORKER.execute(() -> {
            if (stopped) return;
            EmailBackupSender.DeliveryResult res = EmailBackupSender.drainQueue(appCtx);
            try {
                String statusJson = ForgeDatabase.get(appCtx).getEmailBackupStatusJson().toString();
                MainActivity.callback("onNativeEmailBackupStatus", statusJson);
            } catch (Exception ignored) {}
            boolean needsReschedule = !res.ok && res.retryable && ForgeDatabase.get(appCtx).pendingEmailBackupCount() > 0;
            jobFinished(params, needsReschedule);
        });
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        stopped = true;
        return ForgeDatabase.get(getApplicationContext()).pendingEmailBackupCount() > 0;
    }
}
