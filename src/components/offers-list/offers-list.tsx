import { memo, useCallback } from 'react';
import { CardType } from '../../const';
import { Offer } from '../../types/offer';
import PlaceCard from '../place-card/place-card';

type OffersListProps = {
  offers: Offer[];
  cardType?: typeof CardType.Cities | typeof CardType.NearPlaces;
  onListItemHover?: (offerId: string | null) => void;
};

function OffersListComponent({
  offers,
  cardType = CardType.Cities,
  onListItemHover,
}: OffersListProps): JSX.Element {
  const listClassName =
    cardType === CardType.NearPlaces
      ? 'near-places__list places__list'
      : 'cities__places-list places__list tabs__content';

  const handleCardMouseEnter = useCallback(
    (id: string) => {
      onListItemHover?.(id);
    },
    [onListItemHover]
  );

  const handleCardMouseLeave = useCallback(() => {
    onListItemHover?.(null);
  }, [onListItemHover]);

  return (
    <div className={listClassName}>
      {offers.map((offer) => (
        <PlaceCard
          key={offer.id}
          offer={offer}
          cardType={cardType}
          onMouseEnter={handleCardMouseEnter}
          onMouseLeave={handleCardMouseLeave}
        />
      ))}
    </div>
  );
}

const OffersList = memo(OffersListComponent);

export default OffersList;
