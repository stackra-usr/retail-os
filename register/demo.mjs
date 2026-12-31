import { openRegister } from "./register.mjs";
const register = openRegister(":memory:", [
  ["TEA", 375, 8],
  ["BREAD", 250, 10],
]);
console.log(
  register.sell(
    "sample-1",
    [
      { sku: "TEA", quantity: 2 },
      { sku: "BREAD", quantity: 1 },
    ],
    1200,
  ),
);
register.close();
