package org.tejomahima.tmpchurch;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(JitsiMeetPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
