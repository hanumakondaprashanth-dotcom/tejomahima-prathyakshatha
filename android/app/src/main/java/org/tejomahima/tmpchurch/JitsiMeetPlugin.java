package org.tejomahima.tmpchurch;

import android.content.Context;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.jitsi.meet.sdk.JitsiMeetActivity;
import org.jitsi.meet.sdk.JitsiMeetConferenceOptions;
import org.jitsi.meet.sdk.JitsiMeetUserInfo;
import java.net.MalformedURLException;
import java.net.URL;

/**
 * Native Capacitor Plugin for TMP Church Jitsi Fellowship Meetings (tmpchurch package).
 * Launches native JitsiMeetActivity directly inside the Android application.
 */
@CapacitorPlugin(name = "JitsiMeet")
public class JitsiMeetPlugin extends Plugin {
    @PluginMethod
    public void joinMeeting(PluginCall call) {
        String room = call.getString("room");
        if (room == null || room.trim().isEmpty()) {
            call.reject("Must provide a room name");
            return;
        }

        // Test override for server URL
        String serverUrl = "https://meet.guifi.net";
        String token = call.getString("token", null);
        String displayName = call.getString("displayName", "Church Member");
        String subject = call.getString("subject", "TMP Church Fellowship");

        try {
            URL url = new URL(serverUrl);
            JitsiMeetConferenceOptions.Builder builder = new JitsiMeetConferenceOptions.Builder()
                .setServerURL(url)
                .setRoom(room.trim())
                .setSubject(subject)
                .setFeatureFlag("welcomepage.enabled", false)
                .setVideoMuted(true) // Preserved safety config: prevents BlueStacks camera enumeration crash
                .setConfigOverride("disableDeepLinking", true)
                .setConfigOverride("deeplinking.disabled", true);

            if (token != null && !token.trim().isEmpty()) {
                builder.setToken(token.trim());
            }

            JitsiMeetUserInfo userInfo = new JitsiMeetUserInfo();
            userInfo.setDisplayName(displayName);
            builder.setUserInfo(userInfo);

            JitsiMeetConferenceOptions options = builder.build();
            Context context = getContext();
            JitsiMeetActivity.launch(context, options);
            call.resolve();
        } catch (MalformedURLException e) {
            call.reject("Invalid server URL: " + e.getMessage());
        } catch (Exception e) {
            call.reject("Failed to launch Jitsi meeting: " + e.getMessage());
        }
    }
}
