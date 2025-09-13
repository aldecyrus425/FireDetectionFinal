<?php

namespace App\Http\Controllers;

use App\Models\MapImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class mapImageController extends Controller
{
    public function fetchImage()
    {
        $image = MapImage::where('is_active', true)->first();

        return response()->json([
            'src' => $image ? asset('storage/' . $image->file_path) : null
        ]);
    }

    public function uploadImage(Request $request)
    {
        $request->validate([
            'map_image' => 'required|image|max:5120',
        ]);

        $title = substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'), 0, 6);

        $file = $request->file('map_image');

        MapImage::where('is_active', true)->update(['is_active' => false]);

        $path = $file->store('maps', 'public');

        $mapImage = MapImage::create([
            'title'       => $title,
            'file_path'   => $path,
            'file_name'   => $file->getClientOriginalName(),
            'file_type'   => $file->getClientMimeType(),
            'file_size'   => $file->getSize(), 
            'is_active'   => true,
            'uploaded_by' => Auth::user()->id,
        ]);

        return redirect()->back()->with('success', 'Map image updated successfully!');
    }
}
