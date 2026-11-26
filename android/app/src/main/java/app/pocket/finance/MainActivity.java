package app.pocket.finance;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import app.pocket.finance.widget.PocketWidgetPlugin;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PocketWidgetPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
