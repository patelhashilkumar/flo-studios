export default function JobDescription({ job }) {
  return (
    <article className="careers-editorial">
      {/* Section: About Flo Studios */}
      <section className="careers-editorial__section">
        <h2 className="careers-editorial__title">About Flo Studios</h2>
        <div className="careers-editorial__prose">
          <p>{job.aboutCompany}</p>
        </div>
      </section>

      {/* Section: About the Job */}
      <section className="careers-editorial__section">
        <h2 className="careers-editorial__title">About the Job</h2>
        <div className="careers-editorial__prose">
          {(job.aboutJob || []).map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
      </section>

      {/* Section: Responsibilities */}
      {(job.responsibilities || []).length > 0 && (
        <section className="careers-editorial__section">
          <h2 className="careers-editorial__title">Responsibilities</h2>
          <div className="careers-responsibilities-list">
            {job.responsibilities.map((item, idx) => (
              <div key={item.num || idx} className="careers-responsibility-card">
                <div className="careers-responsibility-card__index">{item.num || String(idx + 1).padStart(2, '0')}</div>
                <div className="careers-responsibility-card__content">
                  <h3 className="careers-responsibility-card__title">{item.title}</h3>
                  <p className="careers-responsibility-card__desc">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section: Compensation */}
      {(job.compensationLead || (job.compensationItems || []).length > 0) && (
        <section className="careers-editorial__section">
          <h2 className="careers-editorial__title">Compensation</h2>
          {job.compensationLead && (
            <div className="careers-editorial__prose">
              <p className="careers-lead-highlight">{job.compensationLead}</p>
            </div>
          )}
          {(job.compensationItems || []).length > 0 && (
            <div className="careers-compensation-grid">
              {job.compensationItems.map((item, idx) => (
                <div key={idx} className="careers-info-box">
                  <span className="careers-info-box__label">{item.label}</span>
                  <p className="careers-info-box__text">{item.text}</p>
                </div>
              ))}
            </div>
          )}
          {job.compensationTerms && (
            <p className="careers-compensation-terms">{job.compensationTerms}</p>
          )}
        </section>
      )}

      {/* Section: Qualifications Split */}
      {((job.minimumQualifications || []).length > 0 || (job.preferredQualifications || []).length > 0) && (
        <div className="careers-editorial__grid-pair">
          {/* Minimum Qualifications */}
          {(job.minimumQualifications || []).length > 0 && (
            <section className="careers-editorial__section careers-editorial__section--boxed">
              <h2 className="careers-editorial__title">Minimum Qualifications</h2>
              <ul className="careers-checklist">
                {(job.minimumQualifications || []).map((item, idx) => (
                  <li key={idx} className="careers-checklist__item">
                    <span className="careers-checklist__bullet" aria-hidden="true">•</span>
                    <span className="careers-checklist__text">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Preferred Qualifications */}
          {(job.preferredQualifications || []).length > 0 && (
            <section className="careers-editorial__section careers-editorial__section--boxed">
              <h2 className="careers-editorial__title">Preferred Qualifications</h2>
              <ul className="careers-checklist">
                {(job.preferredQualifications || []).map((item, idx) => (
                  <li key={idx} className="careers-checklist__item">
                    <span className="careers-checklist__bullet" aria-hidden="true">•</span>
                    <span className="careers-checklist__text">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* Section: What Success Looks Like */}
      {job.whatSuccessLooksLike && (
        <section className="careers-editorial__section">
          <h2 className="careers-editorial__title">What Success Looks Like</h2>
          <div className="careers-editorial__prose">
            <p>{job.whatSuccessLooksLike}</p>
          </div>
        </section>
      )}

      {/* Section: You Might Thrive in this Role */}
      {(job.thrivePoints || []).length > 0 && (
        <section className="careers-editorial__section">
          <h2 className="careers-editorial__title">You Might Thrive in this Role</h2>
          <ul className="careers-checklist">
            {(job.thrivePoints || []).map((item, idx) => (
              <li key={idx} className="careers-checklist__item">
                <span className="careers-checklist__bullet" aria-hidden="true">•</span>
                <span className="careers-checklist__text">{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Section: Flo Studios' Mission & Diversity */}
      {job.companyMission && (
        <section className="careers-editorial__section">
          <h2 className="careers-editorial__title">Flo Studios' Mission & Diversity</h2>
          <div className="careers-editorial__prose">
            <p>{job.companyMission}</p>
          </div>
        </section>
      )}

      {/* Section: Equal Opportunity Employer */}
      {job.equalOpportunity && (
        <section className="careers-editorial__section">
          <h2 className="careers-editorial__title">Equal Opportunity Employer</h2>
          <div className="careers-editorial__prose">
            <p>{job.equalOpportunity}</p>
          </div>
        </section>
      )}
    </article>
  )
}
