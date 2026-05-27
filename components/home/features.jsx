export default function Features() {
  const features = [
    {
      title: "Kanban Boards",
      desc: "Drag and drop tasks easily.",
    },
    {
      title: "Real-time Updates",
      desc: "Stay in sync with your team.",
    },
    {
      title: "Team Collaboration",
      desc: "Assign tasks and track progress.",
    },
  ];

  return (
    <section className="px-6">
      <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <div
            key={i}
            className="border rounded-2xl p-6 hover:shadow-sm transition"
          >
            <h3 className="font-semibold text-lg">{f.title}</h3>
            <p className="text-sm text-muted-foreground mt-2">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
