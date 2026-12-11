import {requirePageUser,pageRole} from '@/modules/core/auth';import {CourseManager} from '@/modules/courses/course-manager';
export default async function CoursesPage(){const user=await requirePageUser();if(!['ADMIN','ACCOUNTANT','STUDENT'].includes(user.role))await pageRole(['ADMIN','ACCOUNTANT','STUDENT']);return <CourseManager role={user.role}/>}
