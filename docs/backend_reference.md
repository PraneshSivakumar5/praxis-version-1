# Praxis — Backend Reference (Revision Module)

> **Note:** This is reference documentation only. The Praxis frontend currently uses localStorage. This document provides the schema and API structure for a future MongoDB/Express backend migration.

---

## Mongo Schema — `Revision`

```javascript
const mongoose = require('mongoose')

const RevisionSchema = new mongoose.Schema({
    user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subjectId:     { type: String, default: null },
    subjectName:   { type: String, required: true },
    topicName:     { type: String, required: true },
    dueDate:       { type: Date, required: true },
    revisionType:  { type: String, enum: ['Quick', 'Deep', 'Mock', 'Flashcards'], default: 'Quick' },
    priority:      { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    status:        { type: String, enum: ['pending', 'completed', 'skipped'], default: 'pending' },
    quality:       { type: String, enum: ['easy', 'medium', 'hard', null], default: null },
    completedDate: { type: Date, default: null },
    notes:         { type: String, default: '' },
    interval:      { type: Number, default: null },
    nextRevisionId:{ type: mongoose.Schema.Types.ObjectId, ref: 'Revision', default: null },
}, { timestamps: true })

module.exports = mongoose.model('Revision', RevisionSchema)
```

---

## Controller — `revisionController.js`

| Method | Function | Description |
|---|---|---|
| `GET` | `getRevisions(req, res)` | List all revisions for the authenticated user, with optional query filters (`status`, `dueDate`) |
| `POST` | `createRevision(req, res)` | Create a new revision entry |
| `PATCH` | `completeRevision(req, res)` | Mark revision as completed, set `quality`, auto-schedule next revision via spaced repetition |
| `PATCH` | `rescheduleRevision(req, res)` | Update the `dueDate` of a pending revision |
| `PATCH` | `skipRevision(req, res)` | Mark revision as skipped |
| `DELETE` | `deleteRevision(req, res)` | Remove a revision by ID |

### Spaced Repetition Logic (inside `completeRevision`)

```javascript
const SPACED_DAYS = { Quick: 2, Deep: 7, Mock: 14 }

async function completeRevision(req, res) {
    const revision = await Revision.findById(req.params.id)
    revision.status = 'completed'
    revision.completedDate = new Date()
    revision.quality = req.body.quality
    await revision.save()

    const days = SPACED_DAYS[revision.revisionType]
    if (days) {
        const nextDate = new Date()
        nextDate.setDate(nextDate.getDate() + days)
        const next = await Revision.create({
            user: revision.user,
            subjectId: revision.subjectId,
            subjectName: revision.subjectName,
            topicName: revision.topicName,
            dueDate: nextDate,
            revisionType: revision.revisionType,
            priority: revision.priority,
            notes: revision.notes,
            interval: days,
        })
        revision.nextRevisionId = next._id
        await revision.save()
    }
    res.json(revision)
}
```

---

## Routes — `revisionRoutes.js`

```javascript
const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const ctrl = require('../controllers/revisionController')

router.get   ('/',              auth, ctrl.getRevisions)
router.post  ('/',              auth, ctrl.createRevision)
router.patch ('/:id/complete',  auth, ctrl.completeRevision)
router.patch ('/:id/reschedule',auth, ctrl.rescheduleRevision)
router.patch ('/:id/skip',      auth, ctrl.skipRevision)
router.delete('/:id',           auth, ctrl.deleteRevision)

module.exports = router
```

**Mount in `server.js`:**
```javascript
app.use('/api/revisions', require('./routes/revisionRoutes'))
```

---

## Response Schema — `Student` (API)

> **Important Data Model Updates:** The scoring system uses a `0` to `100` scoring scale calculated from a binary daily check-in array. The legacy `streakDays` field is maintained for backward compatibility but is no longer the primary engagement metric. `rollingScore` replaces it.
> `lastReviewedAt` and `lastReviewedBy` fields are filtered out of student-facing endpoints but are present in admin requests.

### Example Student-Facing Endpoint (`GET /api/student/:id`)

```json
{
  "id": "s_001",
  "name": "Anjali Sharma",
  "batchId": "tnpsc_g1_2024",
  "rollingScore": 85,
  "trend7d": "improving",
  "trend30d": "stable",
  "trendArrow": "↑",
  "trendColor": "#16A34A",
  "avg7d": 88,
  "avg30d": 85,
  "streakDays": 45,
  "recoveryDays": null,
  "dailyLogs": [
    {
      "date": "2024-04-06",
      "checkIn": {
        "study_blocks": true,
        "planned_material": true,
        "wake_discipline": true,
        "followed_plan": true,
        "phone_discipline": false,
        "test_attempted": false
      },
      "disciplineScore": 85
    }
  ]
}
```

### Example Admin-Facing Endpoint (`GET /api/admin/students/:id`)
*Includes all student fields PLUS admin-only review tracking.*

```json
{
  "id": "s_001",
  "name": "Anjali Sharma",
  "batchId": "tnpsc_g1_2024",
  "rollingScore": 85,
  "trend7d": "improving",
  "trend30d": "stable",
  "trendArrow": "↑",
  "trendColor": "#16A34A",
  "avg7d": 88,
  "avg30d": 85,
  "streakDays": 45,
  "recoveryDays": null,
  "lastReviewedAt": "2024-04-01T10:00:00.000Z",
  "lastReviewedBy": "admin_x82",
  "dailyLogs": [ ... ]
}
```

