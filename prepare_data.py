import pandas as pd
import json
import os

# Crear carpeta de salida para React
os.makedirs('src/data', exist_ok=True)

# 1. Cargar Amazon Sale Report.csv
df = pd.read_csv('raw_data/Amazon Sale Report.csv', low_memory=False)
df['Date_parsed'] = pd.to_datetime(df['Date'], format='%m-%d-%y', errors='coerce')
df['Amount'] = pd.to_numeric(df['Amount'], errors='coerce').fillna(0)

# 2. Separar órdenes válidas y canceladas
is_cancelled = df['Status'].str.contains('Cancelled', case=False, na=False)
valid_df = df[~is_cancelled].copy()
cancelled_df = df[is_cancelled].copy()

# 3. KPIs principales
total_orders = int(df['Order ID'].nunique())
valid_orders = int(valid_df['Order ID'].nunique())
cancelled_orders = int(cancelled_df['Order ID'].nunique())
total_revenue = round(float(valid_df['Amount'].sum()), 2)
aov = round(total_revenue / valid_orders, 2) if valid_orders > 0 else 0
cancel_rate = round((cancelled_orders / total_orders) * 100, 1) if total_orders > 0 else 0

# 4. Tendencia mensual (para el gráfico de área/líneas)
valid_df['Month'] = valid_df['Date_parsed'].dt.to_period('M').astype(str)
monthly_trend = (
    valid_df.groupby('Month')['Amount']
    .sum()
    .reset_index()
    .rename(columns={'Month': 'month', 'Amount': 'revenue'})
)
monthly_trend['revenue'] = monthly_trend['revenue'].round(2)

# 5. Top 5 Estados (para barras horizontales)
top_states = (
    valid_df.groupby('ship-state')['Amount']
    .sum()
    .sort_values(ascending=False)
    .head(5)
    .reset_index()
    .rename(columns={'ship-state': 'name', 'Amount': 'value'})
)
top_states['value'] = top_states['value'].round(2)

# 6. Top 5 Categorías
top_categories = (
    valid_df.groupby('Category')['Amount']
    .sum()
    .sort_values(ascending=False)
    .head(5)
    .reset_index()
    .rename(columns={'Category': 'name', 'Amount': 'value'})
)
top_categories['value'] = top_categories['value'].round(2)

# 7. Últimas 50 órdenes (para la tabla interactiva)
recent_orders = (
    df.sort_values(by='Date_parsed', ascending=False)
    .head(50)[['Order ID', 'Date_parsed', 'Category', 'ship-state', 'Status', 'Amount']]
    .copy()
)
recent_orders['Date_parsed'] = recent_orders['Date_parsed'].dt.strftime('%Y-%m-%d')
recent_orders = recent_orders.rename(columns={
    'Order ID': 'id',
    'Date_parsed': 'date',
    'Category': 'category',
    'ship-state': 'country',
    'Status': 'status',
    'Amount': 'amount'
})

# 8. Exportar JSON liviano para React
dashboard_data = {
    "kpis": {
        "totalRevenue": total_revenue,
        "totalOrders": valid_orders,
        "aov": aov,
        "returnRate": cancel_rate,
        "satisfactionScore": round(100 - cancel_rate, 1)  # 85.7% éxito en entregas/no canceladas
    },
    "monthlyTrend": monthly_trend.to_dict(orient='records'),
    "topCountries": top_states.to_dict(orient='records'),
    "topCategories": top_categories.to_dict(orient='records'),
    "recentOrders": recent_orders.to_dict(orient='records')
}

with open('src/data/dashboardData.json', 'w', encoding='utf-8') as f:
    json.dump(dashboard_data, f, ensure_ascii=False, indent=2)

print("✅ Listo: src/data/dashboardData.json generado con tus datos de Amazon.")