// drills.js – run with: node drills.js   (Node 21+ for Object.groupBy)
import { orders } from "./data.js"
import {
  orderTotal, withTotals, deliveredRevenue, averageRating, quantitySold,
  mostExpensiveOrder, countByStatus, revenueByDistrict, statsByDate, topItems,
  customerStats, priceList, markDelivered, rateOrder, changeDistrict, addItem,
  removeCancelled, applyDiscount,
} from "./helpers.js"

const ORIGINAL = JSON.stringify(orders)
const check = (label) => console.log(`[${label}] original untouched:`, JSON.stringify(orders) === ORIGINAL)
const show = (n, value) => console.log(`\n#${n}`, value)

/* ===== Station 1 — map, filter, find ===== */
show(1, orders.map(({ id }) => id))
show(2, orders.map(({ customer }) => customer.name))
show(3, orders.filter(({ status }) => status === "delivered"))
show(4, orders.filter(({ customer }) => customer.district === "Gasabo"))
show(5, orders.find(({ id }) => id === 106))
// Careful: null <= 3 is TRUE in JavaScript, so check for null first
show(6, orders.some(({ rating }) => rating !== null && rating <= 3))
show(7, orders.filter(({ status }) => status === "pending").every(({ rating }) => rating === null))
show(8, [...new Set(orders.map(({ customer }) => customer.name))])
check("Station 1")

/* ===== Station 2 — reduce ===== */
show(9, withTotals(orders))
show(10, deliveredRevenue(orders))
show(11, averageRating(orders))
show(12, quantitySold(orders, "Brochette"))
show(13, mostExpensiveOrder(orders))
show(14, countByStatus(orders))
check("Station 2")

/* ===== Station 3 — grouping & ranking ===== */
show(15, revenueByDistrict(orders))
show(16, statsByDate(orders))
show(17, topItems(orders, 3))
show(18, customerStats(orders))
show(19, priceList(orders))
check("Station 3")

/* ===== Station 4 — immutable updates ===== */
show(20, markDelivered(orders, 105).find(({ id }) => id === 105).status)
show(21, [rateOrder(orders, 101, 1).find(({ id }) => id === 101).rating,   // delivered → changes
          rateOrder(orders, 105, 5) === orders ? "same" : "new array, 105 still " + rateOrder(orders, 105, 5).find(({ id }) => id === 105).rating]) // pending → not rated
show(22, changeDistrict(orders, 101, "Kicukiro").find(({ id }) => id === 101).customer)
show(23, addItem(orders, 102, { name: "Fanta", price: 700, qty: 1 }).find(({ id }) => id === 102).items)
show(24, removeCancelled(orders).map(({ id }) => id))
show(25, applyDiscount(orders, 10).find(({ id }) => id === 101).items)
check("Station 4") // must print true