package app.pocket.finance.widget

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject

data class WidgetTransaction(
    val description: String,
    val amountPaisa: Long,
    val isIncome: Boolean,
    val accountName: String
)

data class WidgetFinanceData(
    val totalBalance: Long,
    val todaySpending: Long,
    val dailySafeSpend: Long,
    val spendableBalance: Long,
    val nextAllowanceDays: Int,
    val cashBalance: Long,
    val bankBalance: Long,
    val esewaBalance: Long,
    val khaltiBalance: Long,
    val weeklyBudgetPct: Int,
    val recentTransactions: List<WidgetTransaction>
) {
    companion object {
        fun default(): WidgetFinanceData {
            return WidgetFinanceData(
                totalBalance = 0L,
                todaySpending = 0L,
                dailySafeSpend = 0L,
                spendableBalance = 0L,
                nextAllowanceDays = 14,
                cashBalance = 0L,
                bankBalance = 0L,
                esewaBalance = 0L,
                khaltiBalance = 0L,
                weeklyBudgetPct = 0,
                recentTransactions = emptyList()
            )
        }
    }
}

object WidgetDataStore {
    private const val PREFS_NAME = "pocket_widget_prefs"
    private const val KEY_DATA = "finance_data_json"

    fun save(context: Context, data: WidgetFinanceData) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val json = JSONObject().apply {
            put("totalBalance", data.totalBalance)
            put("todaySpending", data.todaySpending)
            put("dailySafeSpend", data.dailySafeSpend)
            put("spendableBalance", data.spendableBalance)
            put("nextAllowanceDays", data.nextAllowanceDays)
            put("cashBalance", data.cashBalance)
            put("bankBalance", data.bankBalance)
            put("esewaBalance", data.esewaBalance)
            put("khaltiBalance", data.khaltiBalance)
            put("weeklyBudgetPct", data.weeklyBudgetPct)

            val txArray = JSONArray()
            data.recentTransactions.forEach { tx ->
                txArray.put(JSONObject().apply {
                    put("description", tx.description)
                    put("amountPaisa", tx.amountPaisa)
                    put("isIncome", tx.isIncome)
                    put("accountName", tx.accountName)
                })
            }
            put("recentTransactions", txArray)
        }

        prefs.edit().putString(KEY_DATA, json.toString()).apply()
    }

    fun load(context: Context): WidgetFinanceData {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_DATA, null) ?: return WidgetFinanceData.default()

        return try {
            val json = JSONObject(raw)
            val txArray = json.optJSONArray("recentTransactions") ?: JSONArray()
            val txList = mutableListOf<WidgetTransaction>()

            for (i in 0 until txArray.length()) {
                val item = txArray.getJSONObject(i)
                txList.add(
                    WidgetTransaction(
                        description = item.optString("description", ""),
                        amountPaisa = item.optLong("amountPaisa", 0L),
                        isIncome = item.optBoolean("isIncome", false),
                        accountName = item.optString("accountName", "")
                    )
                )
            }

            WidgetFinanceData(
                totalBalance = json.optLong("totalBalance", 0L),
                todaySpending = json.optLong("todaySpending", 0L),
                dailySafeSpend = json.optLong("dailySafeSpend", 0L),
                spendableBalance = json.optLong("spendableBalance", 0L),
                nextAllowanceDays = json.optInt("nextAllowanceDays", 14),
                cashBalance = json.optLong("cashBalance", 0L),
                bankBalance = json.optLong("bankBalance", 0L),
                esewaBalance = json.optLong("esewaBalance", 0L),
                khaltiBalance = json.optLong("khaltiBalance", 0L),
                weeklyBudgetPct = json.optInt("weeklyBudgetPct", 0),
                recentTransactions = txList
            )
        } catch (e: Exception) {
            WidgetFinanceData.default()
        }
    }

    fun formatNPR(paisa: Long): String {
        val npr = paisa / 100.0
        return String.format("NPR %,.0f", npr)
    }
}
