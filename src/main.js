// src/main.js – dashboard: state → render (Week 4 pattern)
//
// NOTE: we build HTML strings with map + template literals + join("") and set
// innerHTML. That is acceptable here ONLY because the data is our own (data.js).
// Never do this with user-provided text – it would allow XSS.
import "./style.css"
import { orders } from "../data.js"
import {
  withTotals, deliveredRevenue, averageRating, topItems, revenueByDistrict,
} from "../helpers.js"

/* ---------- state ---------- */
const state = { filter: "all" }
const FILTERS = ["all", "delivered", "pending", "cancelled"]

/* Full class names (not built dynamically) so Tailwind can detect them */
const STATUS_BADGE = {
  delivered: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  cancelled: "bg-red-100 text-red-800",
}

const fmt = (n) => `${n.toLocaleString()} RWF`
const allWithTotals = withTotals(orders)

/* ---------- 1. stat cards ---------- */
function renderStats() {
  const [best] = topItems(orders, 1)
  const cards = [
    { label: "Total revenue", value: fmt(deliveredRevenue(orders)) },
    { label: "Delivered orders", value: orders.filter(({ status }) => status === "delivered").length },
    { label: "Average rating", value: `${averageRating(orders)} / 5` },
    { label: "Best-selling item", value: `${best.name} (${best.qty})` },
  ]
  document.getElementById("stats").innerHTML = cards
    .map(({ label, value }) => `
      <div class="rounded-lg bg-white p-4 shadow">
        <p class="text-sm text-slate-500">${label}</p>
        <p class="mt-1 text-xl font-bold">${value}</p>
      </div>`)
    .join("")
}

/* ---------- 2. revenue by district bar chart ---------- */
function renderChart() {
  const entries = Object.entries(revenueByDistrict(orders))
  const max = Math.max(...entries.map(([, value]) => value))
  document.getElementById("chart").innerHTML = entries
    .map(([district, value]) => `
      <div>
        <div class="mb-1 flex justify-between text-sm">
          <span>${district}</span><span class="text-slate-500">${fmt(value)}</span>
        </div>
        <div class="h-4 rounded bg-slate-100">
          <!-- dynamic width = valid use of inline style -->
          <div class="h-4 rounded bg-blue-500" style="width: ${(value / max) * 100}%"></div>
        </div>
      </div>`)
    .join("")
}

/* ---------- 4. filter buttons ---------- */
function renderFilters() {
  document.getElementById("filters").innerHTML = FILTERS
    .map((f) => {
      const active = f === state.filter
      const cls = active
        ? "bg-slate-900 text-white"
        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
      return `<button data-filter="${f}" class="rounded px-3 py-1.5 text-sm capitalize ${cls}">${f}</button>`
    })
    .join("")
}

/* ---------- 3. orders table ---------- */
function renderTable() {
  const visible = allWithTotals.filter(
    ({ status }) => state.filter === "all" || status === state.filter,
  )
  document.getElementById("rows").innerHTML = visible.length
    ? visible
        .map(({ id, customer, total, status }) => `
          <tr class="border-b last:border-0">
            <td class="py-2">#${id}</td>
            <td>${customer.name}</td>
            <td>${customer.district}</td>
            <td class="text-right">${total.toLocaleString()}</td>
            <td class="pl-4">
              <span class="rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_BADGE[status]}">${status}</span>
            </td>
          </tr>`)
        .join("")
    : `<tr><td colspan="5" class="py-4 text-center text-slate-500">No orders.</td></tr>`
}

function render() {
  renderFilters()
  renderTable()
}

/* One listener for all filter buttons (event delegation) */
document.getElementById("filters").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-filter]")
  if (!btn) return
  state.filter = btn.dataset.filter
  render()
})

renderStats()
renderChart()
render()