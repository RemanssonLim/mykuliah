import { Router } from 'express';
import { authRouter } from './auth';
import { metaRouter } from './meta';
import { coursesRouter } from './courses';
import { tasksRouter } from './tasks';
import { schedulesRouter } from './schedules';
import { submissionsRouter } from './submissions';
import { announcementsRouter } from './announcements';
import { profileRouter } from './profile';
import { adminRouter } from './admin';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/meta', metaRouter);
apiRouter.use('/courses', coursesRouter);
apiRouter.use('/tasks', tasksRouter);
apiRouter.use('/schedules', schedulesRouter);
apiRouter.use('/submissions', submissionsRouter);
apiRouter.use('/announcements', announcementsRouter);
apiRouter.use('/profile', profileRouter);
apiRouter.use('/admin', adminRouter);
