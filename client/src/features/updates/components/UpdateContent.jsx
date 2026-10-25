import "./UpdateContent.css";

import { useId, useState } from "react";
import { Tab, Tabs } from "react-bootstrap";

import { getContentSections } from "../helper/updatesHelper";
import UpdateMarkdown from "./UpdateMarkdown";

export default function UpdateContent({ content }) {
  const tabsId = useId();
  const sections = getContentSections(content);
  const [selected, setSelected] = useState(sections[0]?.key);
  const active = sections.some(({ key }) => key === selected) ? selected : sections[0]?.key;
  if (!sections.length) return <p>Belum ada konten untuk ditampilkan.</p>;
  return (
    <section className="update-content" aria-label="Isi pembaruan">
      {sections.length === 1 ? (
        <>
          <p className="update-content__summary">{content[active].summary}</p>
          <UpdateMarkdown>{content[active].markdown}</UpdateMarkdown>
        </>
      ) : (
        <Tabs
          id={tabsId}
          activeKey={active}
          onSelect={setSelected}
          className="update-content__tabs"
        >
          {sections.map(({ key, label }) => (
            <Tab key={key} eventKey={key} title={label}>
              <p className="update-content__summary">{content[key].summary}</p>
              <UpdateMarkdown>{content[key].markdown}</UpdateMarkdown>
            </Tab>
          ))}
        </Tabs>
      )}
    </section>
  );
}
