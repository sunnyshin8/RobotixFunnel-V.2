import type { FastifyInstance } from "fastify";
import type { Container } from "../../../container.js";
import { db } from "../../../infrastructure/database/connection.js";
import { regions, regionCountries } from "../../../infrastructure/database/schema/index.js";
import { eq } from "drizzle-orm";

export async function regionRoutes(
  fastify: FastifyInstance,
  opts: { container: Container }
) {
  // GET /store/regions — List all regions with countries
  fastify.get("/regions", async (_request) => {
    const allRegions = await db
      .select()
      .from(regions)
      .orderBy(regions.name);

    const allCountries = await db
      .select()
      .from(regionCountries)
      .orderBy(regionCountries.name);

    const regionsWithCountries = allRegions.map((region) => ({
      id: region.id,
      name: region.name,
      currency_code: region.currencyCode,
      tax_rate: parseFloat(region.taxRate),
      tax_code: region.taxCode,
      metadata: region.metadata,
      created_at: region.createdAt.toISOString(),
      updated_at: region.updatedAt.toISOString(),
      countries: allCountries
        .filter((c) => c.regionId === region.id)
        .map((c) => ({
          iso_2: c.iso2,
          iso_3: c.iso3,
          name: c.name,
          display_name: c.displayName ?? c.name,
        })),
    }));

    return { regions: regionsWithCountries };
  });

  // GET /store/regions/:id — Get a single region
  fastify.get("/regions/:id", async (request, reply) => {
    const { id } = request.params as { id: string };

    const [region] = await db
      .select()
      .from(regions)
      .where(eq(regions.id, id))
      .limit(1);

    if (!region) {
      return reply.status(404).send({ message: "Region not found" });
    }

    const countries = await db
      .select()
      .from(regionCountries)
      .where(eq(regionCountries.regionId, region.id));

    return {
      region: {
        id: region.id,
        name: region.name,
        currency_code: region.currencyCode,
        tax_rate: parseFloat(region.taxRate),
        tax_code: region.taxCode,
        metadata: region.metadata,
        created_at: region.createdAt.toISOString(),
        updated_at: region.updatedAt.toISOString(),
        countries: countries.map((c) => ({
          iso_2: c.iso2,
          iso_3: c.iso3,
          name: c.name,
          display_name: c.displayName ?? c.name,
        })),
      },
    };
  });
}
