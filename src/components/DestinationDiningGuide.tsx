import { Link, useLocation } from "react-router-dom";
import content from "./destinationDiningContent.json";

const topicAdvice: Record<string, { label: string; advice: string }> = {
  pizza: { label: "Gluten-free pizza", advice: "Compare crust options, then ask about separate preparation surfaces, baking trays and toppings." },
  pasta: { label: "Gluten-free pasta", advice: "Check the menu for pasta alternatives and confirm separate cooking water and utensils." },
  chinese: { label: "Gluten-free Chinese food", advice: "Ask about soy sauce, marinades and thickeners; rice-based dishes are not automatically gluten-free." },
  asian: { label: "Gluten-free Asian food", advice: "Check sauces, noodle ingredients and preparation methods with the restaurant before ordering." },
  sushi: { label: "Gluten-free sushi", advice: "Confirm the sauces, tempura ingredients and preparation area, including whether gluten-free soy sauce is available." },
  ramen: { label: "Gluten-free ramen", advice: "Ask about both the noodles and broth. A noodle substitution alone does not confirm the whole dish is gluten-free." },
  wings: { label: "Gluten-free wings", advice: "Check coatings and sauces, and ask whether the fryer is shared with breaded foods." },
  brunch: { label: "Gluten-free brunch", advice: "Review breakfast and brunch menus, opening hours and cross-contact precautions before visiting." },
  pancakes: { label: "Gluten-free pancakes", advice: "Confirm the batter ingredients and whether the griddle is shared with regular pancakes." },
};

export default function DestinationDiningGuide() {
  const { pathname } = useLocation();
  const destination = content[pathname.replace(/\/$/, "")] as
    | { name: string; country: string; kind: string; topics: string[] }
    | undefined;
  if (!destination) return null;

  const heading = `Find gluten-free options in ${destination.name}`;
  const countryDestination = Object.entries(content)
    .filter(([, entry]) => entry.kind === "country" && entry.country === destination.country)
    .sort(([left], [right]) => left.length - right.length)[0];

  return (
    <section aria-labelledby="destination-dining-heading" className="deferred-section border-t bg-background py-12">
      <div className="container mx-auto max-w-5xl px-4">
        <h2 id="destination-dining-heading" className="mb-4 text-2xl font-bold text-foreground md:text-3xl">{heading}</h2>
        <p className="mb-4 leading-relaxed text-muted-foreground">
          Searching for gluten-free restaurants near me in {destination.name}? Use this guide to compare
          addresses, menu highlights and reviews{destination.kind === "country" ? ", then choose a city to narrow your search" : ""}.
          Proximity depends on your location; confirm current menus and opening hours before visiting.
        </p>
        <p className="mb-6 leading-relaxed text-muted-foreground">
          Whether you need a gluten-free lunch near me or a gluten-free dinner near me, tell the restaurant
          about your dietary needs. Ask about ingredients, shared equipment and cross-contact precautions,
          especially if you have celiac disease. A gluten-free menu option is not the same as a dedicated gluten-free kitchen.
        </p>
        {destination.topics.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {destination.topics.map((topic) => {
              const tip = topicAdvice[topic];
              if (!tip) return null;
              return (
                <article key={topic} className="rounded-xl border border-border bg-card p-5">
                  <h3 className="mb-2 font-semibold text-card-foreground">{tip.label} in {destination.name}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Looking for {tip.label.replace("Gluten-free", "gluten-free")} near me? {tip.advice}
                  </p>
                </article>
              );
            })}
          </div>
        )}
        <p className="mt-6 text-sm text-muted-foreground">
          These are questions to ask, not a guarantee that every listed venue offers each dish. Check individual listings for details.
        </p>
        {destination.kind === "city" && countryDestination && (
          <Link to={countryDestination[0]} className="mt-4 inline-block font-medium text-primary underline underline-offset-4">
            Explore more destinations in {countryDestination[1].name}
          </Link>
        )}
      </div>
    </section>
  );
}