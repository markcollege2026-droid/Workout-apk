package app.forge.workout;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Reconcile jobs after system lifecycle events; never sends mail in the receiver. */
public final class EmailBackupReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context,Intent intent){
        if(Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())||Intent.ACTION_MY_PACKAGE_REPLACED.equals(intent.getAction()))
            EmailBackupJob.reconcile(context);
    }
}
