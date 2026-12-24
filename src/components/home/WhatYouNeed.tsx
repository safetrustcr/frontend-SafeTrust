const requirements = [
  {
    title: "Browse",
    description: "No account needed.",
  },
  {
    title: "Book",
    description:
      "Create a free account for rental checkout; the room demo is public.",
  },
  {
    title: "Pay",
    description: "Connect a Stellar wallet at checkout.",
  },
];

export function WhatYouNeed() {
  return (
    <section aria-labelledby="what-you-need-heading" className="px-4 pb-16">
      <div className="mx-auto max-w-5xl">
        <h2
          id="what-you-need-heading"
          className="home-ink mb-6 text-center text-2xl font-bold"
        >
          What you need
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {requirements.map((item, index) => (
            <li
              key={item.title}
              className="home-glass rounded-2xl p-5 text-center"
            >
              <span className="text-sm font-semibold text-muted-foreground">
                {index + 1}
              </span>
              <h3 className="home-ink mt-1 text-lg font-semibold">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
