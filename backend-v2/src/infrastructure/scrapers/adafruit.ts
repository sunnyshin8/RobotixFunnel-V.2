import axios from "axios";
import * as cheerio from "cheerio";
import { nanoid } from "nanoid";
import { Product, ProductStatus } from "../../domain/entities/product.js";
import { ProductVariant } from "../../domain/entities/product.js";

const BASE_URL = "https://www.adafruit.com";

interface ScrapedProduct {
    title: string;
    price: number;
    handle: string;
    image: string;
    description: string;
}

export async function scrapeAdafruit(categoryUrl: string): Promise<ScrapedProduct[]> {
    try {
        console.log(`Scraping Adafruit: ${categoryUrl}`);
        const response = await axios.get(categoryUrl, {
            headers: {
                "User-Agent":
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
            },
        });

        const $ = cheerio.load(response.data);
        const productsMap = new Map<string, ScrapedProduct>();

        // Select product boxes from category page
        // Based on Adafruit HTML structure (often div.rubric-box or similar)
        // A generic approach: find any <a> inside a product listing area that looks like a product link

        // Let's iterate over typical product containers
        $("div.row.rubric-listing > div, div.product-listing > div, div.col-sm-3").each((_, element) => {
            const el = $(element);

            // Try to find image
            let img = el.find("img").attr("src");
            if (img && !img.startsWith("http")) {
                if (img.startsWith("/")) {
                    img = BASE_URL + img;
                } else {
                    img = BASE_URL + "/" + img;
                }
            }
            // Use larger image if possible
            if (img) img = img.replace("97x73", "300x300");

            // Try to find title
            // Titles are usually in h3 > a, or .product_title
            let title = el.find("h3 a, .product_title a, h1, h2, h3, h4").first().text().trim();
            // Fallback: Use image alt or check specific class
            if (!title) title = el.find("a.product_title_link").text().trim();

            // Try to find price
            let priceText = el.find(".price, .product_price, span.amount").text().trim();
            // Regex for price: $12.34
            if (!priceText) {
                const text = el.text();
                const match = text.match(/\$\d+\.\d{2}/);
                if (match) priceText = match[0];
            }

            if (title && priceText) {
                const priceMatch = priceText.match(/[\d.]+/);
                if (priceMatch) {
                    const price = parseFloat(priceMatch[0]) * 100; // Convert to cents/bani
                    const handle = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

                    if (!productsMap.has(handle)) {
                        productsMap.set(handle, {
                            title,
                            price: Math.round(price),
                            handle,
                            image: img || "",
                            description: `Imported from Adafruit - ${title}`,
                        });
                    }
                }
            }
        });

        const products = Array.from(productsMap.values());
        console.log(`Scraped ${products.length} products from Adafruit.`);
        return products;
    } catch (error) {
        console.error("Error scraping Adafruit:", error);
        return [];
    }
}

export function mapScrapedToEntity(scraped: ScrapedProduct, categoryId: string, brandId: string): Product {
    const id = "prod_" + nanoid();
    // Default properties for product
    const product = new Product({
        id,
        title: scraped.title,
        handle: scraped.handle,
        description: scraped.description,
        status: "published",
        categoryId: categoryId,
        brandId: brandId,
        rrpPrice: scraped.price,
        images: scraped.image ? [{
            url: scraped.image,
            alt: scraped.title,
            rank: 0
        }] : [],
        tags: ["robot", "sensor", "adafruit"],
        variants: [], // Will add below
        createdAt: new Date(),
        updatedAt: new Date(),
    });

    // Add default variant
    const variantId = "var_" + nanoid();
    const variant = new ProductVariant({
        id: variantId,
        title: "Standard",
        productId: id,
        price: scraped.price,
        inventoryQuantity: 50,
        manageInventory: true,
        sku: "AFD-" + scraped.handle.substring(0, 8).toUpperCase(),
        currencyCode: "RON", // Or USD if multi-currency supported
        createdAt: new Date(),
        updatedAt: new Date(),
    });

    product.addVariant(variant);

    return product;
}
