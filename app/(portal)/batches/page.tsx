import {pageRole} from '@/modules/core/auth';import {BatchManager} from '@/modules/courses/batch-manager';export default async function Batches(){await pageRole(['ADMIN']);return <BatchManager/>}
