const express = require('express');
const applicationController = require('../controllers/applicationController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  createApplicationSchema,
  updateApplicationSchema,
  statusSchema,
} = require('../validators/applicationValidators');

const router = express.Router();

router.use(authMiddleware);

router.get('/upcoming-deadlines', applicationController.upcomingDeadlines);
router.get('/due-followups', applicationController.dueFollowups);
router.get('/stats', applicationController.stats);

router.get('/', applicationController.list);
router.post('/', validate(createApplicationSchema), applicationController.create);
router.get('/:id', applicationController.getOne);
router.put('/:id', validate(updateApplicationSchema), applicationController.update);
router.patch('/:id/status', validate(statusSchema), applicationController.updateStatus);
router.delete('/:id', applicationController.remove);

module.exports = router;
