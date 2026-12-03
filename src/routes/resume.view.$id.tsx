import { createFileRoute, redirect } from '@tanstack/react-router';
export const Route = createFileRoute('/resume/view/$id')({ beforeLoad: ({ params }) => { throw redirect({ to: '/r/$id', params }); } });
