
import { db } from "./connection.js";
import { products } from "./schema/index.js";
import fs from "fs";

async function listProducts() {
    console.log("Fetching products...");
    const allProducts = await db.select().from(products);

    let content = "# Product List\n\n";
    content += `Total Products: ${allProducts.length}\n\n`;
    content += "| ID | Title | Handle | Price | Status |\n";
    content += "|---|---|---|---|---|\n";

    allProducts.forEach(p => {
        content += `| ${p.id} | ${p.title} | ${p.handle} | ${p.rrpPrice} | ${p.status} |\n`;
    });

    console.log(content);
    fs.writeFileSync("products_report.md", content);
    console.log("Report saved to products_report.md");
    process.exit(0);
}

listProducts().catch(console.error);
