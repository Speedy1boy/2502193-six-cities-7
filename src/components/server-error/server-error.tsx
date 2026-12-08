function ServerError(): JSX.Element {
  return (
    <div className="cities__places-container cities__places-container--empty container">
      <section className="cities__no-places">
        <div className="cities__status-wrapper tabs__content">
          <b className="cities__status">Server is unavailable</b>
          <p className="cities__status-description">Please try again later</p>
        </div>
      </section>
      <div className="cities__right-section"></div>
    </div>
  );
}

export default ServerError;
