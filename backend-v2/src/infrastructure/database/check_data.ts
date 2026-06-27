
import { db } from "./connection.js";
import { products, regions, regionCountries } from "./schema/index.js";

async function checkData() {
    console.log("--- Checking Regions ---");
    const allRegions = await db.select().from(regions);
    console.log(JSON.stringify(allRegions, null, 2));

    console.log("--- Checking Countries ---");
    const allCountries = await db.select().from(regionCountries);
    console.log(JSON.stringify(allCountries, null, 2));

    console.log("--- Checking Products ---");
    const allProducts = await db.select().from(products);
    console.log(`Total Products: ${allProducts.length}`);
    if (allProducts.length > 0) {
        console.log("Sample Product:", JSON.stringify(allProducts[0], null, 2));
    }
    process.exit(0);
}

checkData().catch(console.error);
