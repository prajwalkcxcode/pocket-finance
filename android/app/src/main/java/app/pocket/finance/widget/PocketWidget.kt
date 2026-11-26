package app.pocket.finance.widget

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.GlanceTheme
import androidx.glance.LocalContext
import androidx.glance.LocalSize
import androidx.glance.action.actionStartActivity
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import app.pocket.finance.MainActivity

class PocketWidget : GlanceAppWidget() {

    companion object {
        private val SMALL_BOX = DpSize(120.dp, 100.dp)
        private val MEDIUM_BOX = DpSize(240.dp, 110.dp)
        private val LARGE_BOX = DpSize(280.dp, 240.dp)
    }

    override val sizeMode: SizeMode = SizeMode.Responsive(
        setOf(SMALL_BOX, MEDIUM_BOX, LARGE_BOX)
    )

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val data = WidgetDataStore.load(context)

        provideContent {
            GlanceTheme {
                val size = LocalSize.current
                when {
                    size.width >= LARGE_BOX.width && size.height >= LARGE_BOX.height -> {
                        LargeWidgetContent(data)
                    }
                    size.width >= MEDIUM_BOX.width -> {
                        MediumWidgetContent(data)
                    }
                    else -> {
                        SmallWidgetContent(data)
                    }
                }
            }
        }
    }
}

// ── Small Widget (Compact 2x1 or 2x2) ──────────────────────────────────────────
// Displays: Total balance, Today's spending, Daily safe limit
@Composable
fun SmallWidgetContent(data: WidgetFinanceData) {
    val context = LocalContext.current
    val openIntent = Intent(context, MainActivity::class.java).apply {
        flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
    }

    Column(
        modifier = GlanceModifier
            .fillMaxSize()
            .background(Color(0xFF0F0F10))
            .cornerRadius(18.dp)
            .padding(12.dp)
            .clickable(actionStartActivity(openIntent)),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(
            modifier = GlanceModifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "pocket.",
                style = TextStyle(
                    color = Color(0xFF22C55E),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold
                )
            )
        }

        Spacer(modifier = GlanceModifier.height(4.dp))

        Text(
            text = "Total Balance",
            style = TextStyle(color = Color(0xFFA1A1AA), fontSize = 10.sp)
        )
        Text(
            text = WidgetDataStore.formatNPR(data.totalBalance),
            style = TextStyle(
                color = Color.White,
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold
            )
        )

        Spacer(modifier = GlanceModifier.height(6.dp))

        Row(
            modifier = GlanceModifier.fillMaxWidth(),
            horizontalAlignment = Alignment.Start
        ) {
            Column {
                Text(
                    text = "Today: " + WidgetDataStore.formatNPR(data.todaySpending),
                    style = TextStyle(color = Color(0xFFF87171), fontSize = 10.sp)
                )
                Text(
                    text = "Safe: " + WidgetDataStore.formatNPR(data.dailySafeSpend) + "/d",
                    style = TextStyle(color = Color(0xFF4ADE80), fontSize = 10.sp)
                )
            }
        }
    }
}

// ── Medium Widget (4x1 or 4x2) ────────────────────────────────────────────────
// Displays: Total balance, Today's expenses, Spendable balance, Next allowance, Quick Add
@Composable
fun MediumWidgetContent(data: WidgetFinanceData) {
    val context = LocalContext.current
    val openIntent = Intent(context, MainActivity::class.java).apply {
        flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
    }
    val addExpenseIntent = Intent(context, MainActivity::class.java).apply {
        flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        data = Uri.parse("pocket://action/add-expense")
    }

    Row(
        modifier = GlanceModifier
            .fillMaxSize()
            .background(Color(0xFF0F0F10))
            .cornerRadius(20.dp)
            .padding(14.dp)
            .clickable(actionStartActivity(openIntent)),
        verticalAlignment = Alignment.CenterVertically
    ) {
        // Left column: Balances
        Column(
            modifier = GlanceModifier.defaultWeight()
        ) {
            Text(
                text = "Total Balance",
                style = TextStyle(color = Color(0xFFA1A1AA), fontSize = 10.sp, fontWeight = FontWeight.Medium)
            )
            Text(
                text = WidgetDataStore.formatNPR(data.totalBalance),
                style = TextStyle(color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
            )

            Spacer(modifier = GlanceModifier.height(4.dp))

            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = "Spendable: ",
                    style = TextStyle(color = Color(0xFF71717A), fontSize = 11.sp)
                )
                Text(
                    text = WidgetDataStore.formatNPR(data.spendableBalance),
                    style = TextStyle(color = Color(0xFF22C55E), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                )
            }
        }

        // Right column: Daily limit & Quick Add Action
        Column(
            horizontalAlignment = Alignment.End
        ) {
            Text(
                text = "Today's Spent: " + WidgetDataStore.formatNPR(data.todaySpending),
                style = TextStyle(color = Color(0xFFF87171), fontSize = 11.sp)
            )
            Text(
                text = "Next In: ${data.nextAllowanceDays} days",
                style = TextStyle(color = Color(0xFFA1A1AA), fontSize = 10.sp)
            )

            Spacer(modifier = GlanceModifier.height(8.dp))

            // Quick Add Action Button
            Box(
                modifier = GlanceModifier
                    .background(Color(0xFF22C55E))
                    .cornerRadius(12.dp)
                    .padding(horizontal = 10.dp, vertical = 6.dp)
                    .clickable(actionStartActivity(addExpenseIntent)),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "+ Add Expense",
                    style = TextStyle(color = Color.Black, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                )
            }
        }
    }
}

// ── Large Widget (4x3 or 4x4) ────────────────────────────────────────────────
// Displays: Total balance, Individual account summaries, Recent transactions, Weekly budget, Quick Actions
@Composable
fun LargeWidgetContent(data: WidgetFinanceData) {
    val context = LocalContext.current
    val openIntent = Intent(context, MainActivity::class.java).apply {
        flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
    }
    val addExpenseIntent = Intent(context, MainActivity::class.java).apply {
        flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        data = Uri.parse("pocket://action/add-expense")
    }
    val addIncomeIntent = Intent(context, MainActivity::class.java).apply {
        flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        data = Uri.parse("pocket://action/add-income")
    }

    Column(
        modifier = GlanceModifier
            .fillMaxSize()
            .background(Color(0xFF0F0F10))
            .cornerRadius(24.dp)
            .padding(16.dp)
            .clickable(actionStartActivity(openIntent))
    ) {
        // Header Row
        Row(
            modifier = GlanceModifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "pocket.",
                style = TextStyle(color = Color(0xFF22C55E), fontSize = 14.sp, fontWeight = FontWeight.Bold)
            )
            Spacer(modifier = GlanceModifier.defaultWeight())
            Text(
                text = "Safe: ${WidgetDataStore.formatNPR(data.dailySafeSpend)}/day",
                style = TextStyle(color = Color(0xFFA1A1AA), fontSize = 11.sp)
            )
        }

        Spacer(modifier = GlanceModifier.height(6.dp))

        // Balance Hero
        Text(
            text = WidgetDataStore.formatNPR(data.totalBalance),
            style = TextStyle(color = Color.White, fontSize = 24.sp, fontWeight = FontWeight.Bold)
        )

        Spacer(modifier = GlanceModifier.height(10.dp))

        // Multi-Account Strip
        Row(
            modifier = GlanceModifier
                .fillMaxWidth()
                .background(Color(0xFF18181B))
                .cornerRadius(12.dp)
                .padding(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = GlanceModifier.defaultWeight()) {
                Text(text = "Cash", style = TextStyle(color = Color(0xFF71717A), fontSize = 9.sp))
                Text(text = WidgetDataStore.formatNPR(data.cashBalance), style = TextStyle(color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold))
            }
            Column(modifier = GlanceModifier.defaultWeight()) {
                Text(text = "Bank", style = TextStyle(color = Color(0xFF71717A), fontSize = 9.sp))
                Text(text = WidgetDataStore.formatNPR(data.bankBalance), style = TextStyle(color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold))
            }
            Column(modifier = GlanceModifier.defaultWeight()) {
                Text(text = "eSewa", style = TextStyle(color = Color(0xFF71717A), fontSize = 9.sp))
                Text(text = WidgetDataStore.formatNPR(data.esewaBalance), style = TextStyle(color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold))
            }
            Column(modifier = GlanceModifier.defaultWeight()) {
                Text(text = "Khalti", style = TextStyle(color = Color(0xFF71717A), fontSize = 9.sp))
                Text(text = WidgetDataStore.formatNPR(data.khaltiBalance), style = TextStyle(color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold))
            }
        }

        Spacer(modifier = GlanceModifier.height(12.dp))

        // Recent Activity Title
        Text(
            text = "RECENT TRANSACTIONS",
            style = TextStyle(color = Color(0xFF71717A), fontSize = 10.sp, fontWeight = FontWeight.Bold)
        )

        Spacer(modifier = GlanceModifier.height(4.dp))

        if (data.recentTransactions.isEmpty()) {
            Text(
                text = "No recent transactions",
                style = TextStyle(color = Color(0xFF52525B), fontSize = 11.sp)
            )
        } else {
            data.recentTransactions.take(2).forEach { tx ->
                Row(
                    modifier = GlanceModifier
                        .fillMaxWidth()
                        .padding(vertical = 2.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = tx.description,
                        style = TextStyle(color = Color(0xFFE4E4E7), fontSize = 11.sp),
                        modifier = GlanceModifier.defaultWeight()
                    )
                    Text(
                        text = (if (tx.isIncome) "+" else "-") + WidgetDataStore.formatNPR(tx.amountPaisa),
                        style = TextStyle(
                            color = if (tx.isIncome) Color(0xFF22C55E) else Color(0xFFEF4444),
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold
                        )
                    )
                }
            }
        }

        Spacer(modifier = GlanceModifier.defaultWeight())

        // Quick Actions Bottom Row
        Row(
            modifier = GlanceModifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = GlanceModifier
                    .background(Color(0xFF27272A))
                    .cornerRadius(12.dp)
                    .padding(horizontal = 12.dp, vertical = 8.dp)
                    .clickable(actionStartActivity(addExpenseIntent))
            ) {
                Text(
                    text = "- Add Expense",
                    style = TextStyle(color = Color(0xFFF87171), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                )
            }

            Spacer(modifier = GlanceModifier.width(8.dp))

            Box(
                modifier = GlanceModifier
                    .background(Color(0xFF27272A))
                    .cornerRadius(12.dp)
                    .padding(horizontal = 12.dp, vertical = 8.dp)
                    .clickable(actionStartActivity(addIncomeIntent))
            ) {
                Text(
                    text = "+ Add Income",
                    style = TextStyle(color = Color(0xFF4ADE80), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                )
            }
        }
    }
}
