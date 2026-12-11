import { memo } from 'react';
import { Link, generatePath, useNavigate } from 'react-router-dom';
import {
  AppRoute,
  AuthorizationStatus,
  CardImageSize,
  CardType,
  CardTypeName,
  FavoriteStatus,
} from '../../const';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { changeFavoriteStatusAction } from '../../store/api-actions';
import { selectAuthorizationStatus } from '../../store/user-process/selectors';
import { Offer } from '../../types/offer';
import { capitalize, getRatingWidth } from '../../utils/format';

type PlaceCardProps = {
  offer: Offer;
  cardType?: CardTypeName;
  onMouseEnter?: (id: string) => void;
  onMouseLeave?: () => void;
};

function PlaceCardComponent({
  offer,
  cardType = CardType.Cities,
  onMouseEnter,
  onMouseLeave,
}: PlaceCardProps): JSX.Element {
  const { id, title, type, price, isFavorite, isPremium, rating, previewImage } = offer;
  const ratingWidth = getRatingWidth(rating);
  const isFavorites = cardType === CardType.Favorites;
  const imageSize = isFavorites ? CardImageSize.Favorites : CardImageSize.Default;
  const offerLink = generatePath(AppRoute.Offer, { id });

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);

  const handleBookmarkClick = () => {
    if (authorizationStatus !== AuthorizationStatus.Auth) {
      navigate(AppRoute.Login);
      return;
    }

    dispatch(
      changeFavoriteStatusAction({
        offerId: id,
        status: isFavorite ? FavoriteStatus.Removed : FavoriteStatus.Added,
      })
    );
  };

  const handleCardMouseEnter = () => {
    onMouseEnter?.(id);
  };

  const handleCardMouseLeave = () => {
    onMouseLeave?.();
  };

  return (
    <article
      className={`${cardType}__card place-card`}
      onMouseEnter={handleCardMouseEnter}
      onMouseLeave={handleCardMouseLeave}
    >
      {isPremium && (
        <div className="place-card__mark">
          <span>Premium</span>
        </div>
      )}
      <div className={`${cardType}__image-wrapper place-card__image-wrapper`}>
        <Link to={offerLink}>
          <img
            className="place-card__image"
            src={previewImage}
            width={imageSize.Width}
            height={imageSize.Height}
            alt={title}
          />
        </Link>
      </div>
      <div className={`${isFavorites ? 'favorites__card-info ' : ''}place-card__info`}>
        <div className="place-card__price-wrapper">
          <div className="place-card__price">
            <b className="place-card__price-value">&euro;{price}</b>
            <span className="place-card__price-text">&#47;&nbsp;night</span>
          </div>
          <button
            className={`place-card__bookmark-button ${
              isFavorite ? 'place-card__bookmark-button--active ' : ''
            }button`}
            type="button"
            onClick={handleBookmarkClick}
          >
            <svg className="place-card__bookmark-icon" width="18" height="19">
              <use xlinkHref="#icon-bookmark"></use>
            </svg>
            <span className="visually-hidden">
              {isFavorite ? 'In bookmarks' : 'To bookmarks'}
            </span>
          </button>
        </div>
        <div className="place-card__rating rating">
          <div className="place-card__stars rating__stars">
            <span style={{ width: ratingWidth }}></span>
            <span className="visually-hidden">Rating</span>
          </div>
        </div>
        <h2 className="place-card__name">
          <Link to={offerLink}>{title}</Link>
        </h2>
        <p className="place-card__type">{capitalize(type)}</p>
      </div>
    </article>
  );
}

const PlaceCard = memo(PlaceCardComponent);

export default PlaceCard;
