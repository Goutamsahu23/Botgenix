import { industries } from "../../constants/landingContent";
import { Reveal } from "@/lib/motion/Reveal";
import { BookOpenIcon, BuildingIcon, HomeIcon, LayoutDashboardIcon, PlusIcon, ShoppingCartIcon } from "@/lib/icons";

const industryIcons = {
  SaaS: LayoutDashboardIcon,
  Ecommerce: ShoppingCartIcon,
  Healthcare: PlusIcon,
  "Real estate": HomeIcon,
  Education: BookOpenIcon,
  Agencies: BuildingIcon,
};

export function IndustriesSection() {
  return (
    <section className="industries-section">
      <div className="landing-container">
        <Reveal className="section-heading centered-heading">
          <span className="section-kicker">Built for knowledge-rich businesses</span>
          <h2>Your documents already know the answer.</h2>
          <p>Botgenix helps customers find it, whatever business you are in.</p>
        </Reveal>
        <div className="industries-list">
          {industries.map(([name, description], index) => {
            const Icon = industryIcons[name];
            return (
              <Reveal key={name} delay={(index % 3) * 60}>
                <article className="industry-row">
                  <span className="industry-icon">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3>{name}</h3>
                    <p>{description}</p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
