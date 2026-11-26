package app.pocket.finance.widget

import android.content.Context
import androidx.glance.appwidget.updateAll
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@CapacitorPlugin(name = "PocketWidget")
class PocketWidgetPlugin : Plugin() {

    @PluginMethod
    fun updateWidgetData(call: PluginCall) {
        val context: Context = context

        val totalBalance = call.getLong("totalBalance", 0L) ?: 0L
        val todaySpending = call.getLong("todaySpending", 0L) ?: 0L
        val dailySafeSpend = call.getLong("dailySafeSpend", 0L) ?: 0L
        val spendableBalance = call.getLong("spendableBalance", 0L) ?: 0L
        val nextAllowanceDays = call.getInt("nextAllowanceDays", 14) ?: 14
        val cashBalance = call.getLong("cashBalance", 0L) ?: 0L
        val bankBalance = call.getLong("bankBalance", 0L) ?: 0L
        val esewaBalance = call.getLong("esewaBalance", 0L) ?: 0L
        val khaltiBalance = call.getLong("khaltiBalance", 0L) ?: 0L
        val weeklyBudgetPct = call.getInt("weeklyBudgetPct", 0) ?: 0

        val recentArray = call.getArray("recentTransactions")
        val txList = mutableListOf<WidgetTransaction>()
        if (recentArray != null) {
            for (i in 0 until recentArray.length()) {
                val item = recentArray.optJSONObject(i)
                if (item != null) {
                    txList.add(
                        WidgetTransaction(
                            description = item.optString("description", ""),
                            amountPaisa = item.optLong("amountPaisa", 0L),
                            isIncome = item.optBoolean("isIncome", false),
                            accountName = item.optString("accountName", "")
                        )
                    )
                }
            }
        }

        val data = WidgetFinanceData(
            totalBalance = totalBalance,
            todaySpending = todaySpending,
            dailySafeSpend = dailySafeSpend,
            spendableBalance = spendableBalance,
            nextAllowanceDays = nextAllowanceDays,
            cashBalance = cashBalance,
            bankBalance = bankBalance,
            esewaBalance = esewaBalance,
            khaltiBalance = khaltiBalance,
            weeklyBudgetPct = weeklyBudgetPct,
            recentTransactions = txList
        )

        WidgetDataStore.save(context, data)

        // Trigger Jetpack Glance Widget update
        CoroutineScope(Dispatchers.Main).launch {
            try {
                PocketWidget().updateAll(context)
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }

        call.resolve()
    }
}
