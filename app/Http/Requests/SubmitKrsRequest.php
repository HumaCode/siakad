<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SubmitKrsRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'course_codes' => ['required', 'array'],
            'course_codes.*' => ['exists:mata_kuliahs,kode'],
            'notes' => ['nullable', 'string'],
        ];
    }
}
