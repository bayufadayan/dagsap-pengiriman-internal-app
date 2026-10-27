import "./UpdateContent.css";

import { useId, useState } from "react";
import { Tab, Tabs } from "react-bootstrap";

import { useAuth } from "@/features/auth/context/AuthContext";

import { getContentSections } from "../helper/updatesHelper";
import UpdateMarkdown from "./UpdateMarkdown";
import UpdateSummaryDialog from "./UpdateSummaryDialog";

export default function UpdateContent({ content }) {
  const tabsId = useId();
  const activeUser = useAuth();
  const userMainRole = activeUser.user.role;
  const sections = getContentSections(content);
  const [selected, setSelected] = useState(userMainRole || sections[0]?.key);
  const [showSummary, setShowSummary] = useState(false);
  const active = sections.some(({ key }) => key === selected) ? selected : sections[0]?.key;
  if (!sections.length) return <p>Belum ada konten untuk ditampilkan.</p>;

  console.log(userMainRole);
  console.log(sections);
  return (
    <section className="update-content" aria-label="Isi pembaruan">
      {sections.length === 1 ? (
        <>
          <button
            type="button"
            className="btn btn-outline-primary update-content__summary-button"
            onClick={() => setShowSummary(true)}
          >
            Lihat ringkasan
          </button>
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
              <button
                type="button"
                className="btn btn-outline-primary update-content__summary-button"
                onClick={() => setShowSummary(true)}
              >
                Lihat ringkasan
              </button>
              <UpdateMarkdown>{content[key].markdown}</UpdateMarkdown>
            </Tab>
          ))}
        </Tabs>
      )}
      {showSummary && (
        <UpdateSummaryDialog
          summary={content[active].summary}
          label={sections.find(({ key }) => key === active)?.label}
          onHide={() => setShowSummary(false)}
        />
      )}
    </section>
  );
}
