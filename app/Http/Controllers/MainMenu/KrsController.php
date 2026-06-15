<?php

namespace App\Http\Controllers\MainMenu;

use App\Http\Controllers\Controller;
use App\Http\Requests\SubmitKrsRequest;
use App\Http\Requests\UpdateKrsStatusRequest;
use App\Services\KrsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KrsController extends Controller
{
    protected KrsService $krsService;

    /**
     * KrsController constructor.
     */
    public function __construct(KrsService $krsService)
    {
        $this->krsService = $krsService;
    }

    /**
     * Display the KRS overview page with stats, submissions, and course catalog.
     */
    public function index(Request $request): Response
    {
        $data = $this->krsService->getKrsData();

        return Inertia::render('MainMenu/Krs/Krs', [
            'stats' => $data['stats'],
            'submissions' => $data['submissions'],
            'mkCatalog' => $data['mkCatalog'],
        ]);
    }

    /**
     * Approve a student's KRS submission.
     */
    public function approve(UpdateKrsStatusRequest $request, $id): RedirectResponse
    {
        $this->krsService->approveKrs($id, $request->input('catatan'));

        return back();
    }

    /**
     * Reject a student's KRS submission.
     */
    public function reject(UpdateKrsStatusRequest $request, $id): RedirectResponse
    {
        $this->krsService->rejectKrs($id, $request->input('catatan'));

        return back();
    }

    /**
     * Mark a student's KRS submission for revision.
     */
    public function revision(UpdateKrsStatusRequest $request, $id): RedirectResponse
    {
        $this->krsService->revisionKrs($id, $request->input('catatan'));

        return back();
    }

    /**
     * Bulk approve all pending KRS submissions.
     */
    public function bulkApprove(Request $request): RedirectResponse
    {
        $this->krsService->bulkApproveKrs();

        return back();
    }

    /**
     * Submit/update student's KRS choices.
     */
    public function submit(SubmitKrsRequest $request): RedirectResponse
    {
        $this->krsService->submitKrs(
            $request->input('course_codes'),
            $request->input('notes'),
            auth()->id()
        );

        return back();
    }
}
