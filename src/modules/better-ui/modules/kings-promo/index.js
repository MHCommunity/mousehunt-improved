import { onRequest, replaceTextInElement } from '@utils';

/**
 * Change the text in the Kings Calibrator promo.
 */
const kingsPromoTextChange = () => {
  const kingsPromo = document.querySelector('.shopsPage-kingsCalibratorPromo');
  if (kingsPromo) {
    replaceTextInElement(kingsPromo, 'and even', 'and');
  }
};

export default async () => {
  onRequest('users/dailyreward.php', kingsPromoTextChange);
};
