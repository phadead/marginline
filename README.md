# Marginline

Marginline is an offline e-commerce calculator for break-even CPA, break-even ROAS, and estimated profit after ads. It also shows per-order profit and ROAS at the ad cost you enter.

## Run the calculator

Open [index.html](index.html) in a browser. The entire app is in that file. It requires no installation, network connection, API keys, or external libraries. It does not store or transmit inputs.

Enter average order value, product cost, shipping cost, and ad cost per order in USD. Enter the transaction fee as a percentage and order volume as a whole number. The results update as you type. **Reset example** restores the starting values.

Use figures for the same set of orders and time period. Enter the average order revenue you keep before costs, accounting for discounts. If only some orders came from ads, use the order count and average costs for the group you want to model, and divide that group's ad spend by its order count to get ad cost per order. Fixed overhead, taxes, and refunds are outside the model.

## Formulas

| Metric | Formula |
| --- | --- |
| Transaction fee per order | Average order value × transaction fee percentage ÷ 100, rounded to the nearest cent |
| Non-ad costs per order | Product cost + shipping cost + transaction fee per order |
| Margin before ads | Average order value − non-ad costs per order |
| Break-even CPA | Margin before ads |
| Break-even ROAS | Average order value ÷ break-even CPA |
| ROAS at this CPA | Average order value ÷ ad cost per order |
| Profit per order | Margin before ads − ad cost per order |
| Total profit after ads | Profit per order × orders |

CPA here is cost per order, and ROAS is return on ad spend expressed as a multiple. If margin before ads is negative, the calculator leaves both break-even targets blank. If that margin is zero, only \$0 CPA breaks even and there is no finite break-even ROAS. Actual ROAS is undefined at zero ad spend. ROAS values are displayed to two decimal places.

With the starting example, an \$80 order with \$26 in product costs, \$7 in shipping, and a 3% fee has a **\$44.60 break-even CPA** and a **1.79× break-even ROAS**. At a \$24 ad cost, that leaves **\$20.60 per order**, or **\$2,060.00 over 100 orders**.

## Run the tests

With Node.js 18 or later, run this from the folder containing `index.html`.

```sh
node --test tests/calculator.test.cjs
```

The tests run the calculation code embedded in the HTML and cover the default example, profit and loss, zero inputs, unattainable break-even targets, fee rounding, and totals at the supported limits.

## License

[MIT](LICENSE)
