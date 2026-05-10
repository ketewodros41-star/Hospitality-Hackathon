import { Router } from 'express';
import { getGuestPortalReservation, requestPortalHousekeeping } from '../controllers/portalController';

const router = Router();

router.get('/:reservationId', getGuestPortalReservation);
router.post('/:reservationId/housekeeping', requestPortalHousekeeping);

export default router;
