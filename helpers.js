// helpers.js – pure functions shared by drills.js and the dashboard.
// None of them mutate their input.

/* ---------- Station 2 helpers ---------- */
export const orderTotal = ({ items }) =>
  items.reduce((sum, { price, qty }) => sum + price * qty, 0)

export const withTotals = (orders) =>
  orders.map((order) => ({ ...order, total: orderTotal(order) }))

export const deliveredRevenue = (orders) =>
  orders
    .filter(({ status }) => status === "delivered")
    .reduce((sum, order) => sum + orderTotal(order), 0)

export const averageRating = (orders) => {
  const ratings = orders.map(({ rating }) => rating).filter((r) => r !== null)
  if (ratings.length === 0) return 0
  const avg = ratings.reduce((sum, r) => sum + r, 0) / ratings.length
  return Math.round(avg * 10) / 10
}

export const quantitySold = (orders, itemName) =>
  orders
    .flatMap(({ items }) => items)
    .filter(({ name }) => name === itemName)
    .reduce((sum, { qty }) => sum + qty, 0)

export const mostExpensiveOrder = (orders) =>
  orders.reduce((best, order) => (orderTotal(order) > orderTotal(best) ? order : best))

export const countByStatus = (orders) =>
  orders.reduce((counts, { status }) => ({ ...counts, [status]: (counts[status] ?? 0) + 1 }), {})

/* ---------- Station 3 helpers ---------- */
export const revenueByDistrict = (orders) =>
  orders
    .filter(({ status }) => status === "delivered")
    .reduce(
      (acc, order) => ({
        ...acc,
        [order.customer.district]: (acc[order.customer.district] ?? 0) + orderTotal(order),
      }),
      {},
    )

// Assumption: "revenue" per date counts every order's total (change the filter if you prefer delivered only)
export const statsByDate = (orders) =>
  Object.entries(Object.groupBy(orders, ({ date }) => date)).map(([date, list]) => ({
    date,
    count: list.length,
    revenue: list.reduce((sum, order) => sum + orderTotal(order), 0),
  }))

export const quantityByItem = (orders) =>
  orders
    .flatMap(({ items }) => items)
    .reduce((acc, { name, qty }) => ({ ...acc, [name]: (acc[name] ?? 0) + qty }), {})

export const topItems = (orders, n = 3) =>
  Object.entries(quantityByItem(orders))
    .map(([name, qty]) => ({ name, qty }))
    .toSorted((a, b) => b.qty - a.qty)
    .slice(0, n)

// Assumption: cancelled orders are not counted as "spent"
export const customerStats = (orders) =>
  Object.values(
    orders
      .filter(({ status }) => status !== "cancelled")
      .reduce((acc, order) => {
        const { name } = order.customer
        const current = acc[name] ?? { name, orders: 0, spent: 0 }
        return {
          ...acc,
          [name]: { ...current, orders: current.orders + 1, spent: current.spent + orderTotal(order) },
        }
      }, {}),
  ).toSorted((a, b) => b.spent - a.spent)

export const priceList = (orders) =>
  Object.fromEntries(orders.flatMap(({ items }) => items).map(({ name, price }) => [name, price]))

/* ---------- Station 4: immutable updates ---------- */
export const markDelivered = (orders, id) =>
  orders.map((order) =>
    order.id === id && order.status === "pending" ? { ...order, status: "delivered" } : order,
  )

export const rateOrder = (orders, id, rating) =>
  orders.map((order) =>
    order.id === id && order.status === "delivered" ? { ...order, rating } : order,
  )

export const changeDistrict = (orders, id, district) =>
  orders.map((order) =>
    order.id === id ? { ...order, customer: { ...order.customer, district } } : order,
  )

export const addItem = (orders, id, item) =>
  orders.map((order) =>
    order.id === id ? { ...order, items: [...order.items, item] } : order,
  )

export const removeCancelled = (orders) =>
  orders.filter(({ status }) => status !== "cancelled")

export const applyDiscount = (orders, percent) =>
  orders.map((order) => ({
    ...order,
    items: order.items.map((item) => ({
      ...item,
      price: Math.round(item.price * (1 - percent / 100)),
    })),
  }))