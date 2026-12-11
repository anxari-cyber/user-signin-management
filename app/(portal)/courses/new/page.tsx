import {pageRole} from '@/modules/core/auth';import {CourseForm} from '@/modules/courses/course-manager';
export default async function NewCourse(){await pageRole(['ADMIN']);return <><p className="eyebrow">LEARNING CATALOG</p><h1 className="page-title">Add a course</h1><p className="mt-2 text-slate-500">Create a new learning program.</p><CourseForm/></>}
