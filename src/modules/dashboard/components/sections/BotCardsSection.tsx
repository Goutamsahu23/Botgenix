import { dashboardContent } from "../../constants/dashboardContent";
import { botIcons } from "../iconMaps";
import { BookingBotRow } from "../ui/BookingBotRow";
import { BotCard } from "../ui/BotCard";

export function BotCardsSection() {
  const { bots, bookingBot } = dashboardContent;

  return (
    <section className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        {bots.map((bot) => {
          const Icon = botIcons[bot.icon];
          return (
            <BotCard
              key={bot.id}
              name={bot.name}
              status={bot.status}
              icon={Icon}
              iconWrapperClassName={bot.iconWrapperClassName}
              iconClassName={bot.iconClassName}
              stats={bot.stats}
              manageHref={bot.manageHref}
              teamAvatars={"teamAvatars" in bot ? bot.teamAvatars : undefined}
              showProgress={"showProgress" in bot ? bot.showProgress : undefined}
              progress={"progress" in bot ? bot.progress : undefined}
              progressLabel={
                "progressLabel" in bot ? bot.progressLabel : undefined
              }
            />
          );
        })}
      </div>

      <BookingBotRow
        name={bookingBot.name}
        description={bookingBot.description}
        status={bookingBot.status}
        icon={botIcons[bookingBot.icon]}
        iconWrapperClassName={bookingBot.iconWrapperClassName}
        iconClassName={bookingBot.iconClassName}
        lastSync={bookingBot.lastSync}
        settingsHref={bookingBot.settingsHref}
      />
    </section>
  );
}
