import dns from 'node:dns/promises';
import net from 'node:net';
import https from 'https';
import http from 'http';
import fs from "fs";
import Jimp from "jimp";


// filterImageFromURL
// helper function to download, filter, and save the filtered image locally
// returns the absolute path to the local image
// INPUTS
//    inputURL: string - a publicly accessible url to an image file
// RETURNS
//    an absolute path to a filtered image locally saved file
function isPrivateIPv4(ip) {
    const parts = ip.split('.').map(Number);

    if (
        parts.length !== 4 ||
        parts.some(n => !Number.isInteger(n) || n < 0 || n > 255)
    ) {
        return true;
    }

    const [a, b, c] = parts;

    return (
        a === 0 ||
        a === 10 ||
        a === 127 ||
        a >= 224 ||
        (a === 100 && b >= 64 && b <= 127) ||
        (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 0 && c === 0) ||
        (a === 192 && b === 0 && c === 2) ||
        (a === 192 && b === 88 && c === 99) ||
        (a === 192 && b === 168) ||
        (a === 198 && (b === 18 || b === 19)) ||
        (a === 198 && b === 51 && c === 100) ||
        (a === 203 && b === 0 && c === 113)
    );
}

 export async function filterImageFromURL(inputURL) {
  return new Promise(async (resolve, reject) => {
    try {
	const controller = new AbortController();
	const parsedUrl = new URL(inputURL);

	const addresses = await dns.lookup(parsedUrl.hostname, {
	    all: true,
	    family: 4
	});

	// Step 1: Ensure DNS returned addresses
	if (addresses.length === 0) {
	    throw new Error('Unable to resolve image hostname.');
	}

	// Step 2: Validate every resolved address
	for (const address of addresses) {
	    if (
	        address.family !== 4 ||
	        isPrivateIPv4(address.address)
	    ) {
	        throw new Error(
	            'Image URL resolves to a restricted network address.'
	        );
	    }
	}

	// Step 3: Select a validated address
	const validatedAddress = addresses[0].address;


	const totalTimeout = setTimeout(() => {
	    controller.abort();
	}, 30000);

	let imageBuffer;

	try {
	    imageBuffer = await new Promise((resolve, reject) => {
	        const client = inputURL.startsWith('https:') ? https : http;

	        const request = client.get(inputURL, {
		    timeout: 15000,
		    signal: controller.signal,

		    lookup: (hostname, options, callback) => {
			    if (options.all) {
			        callback(null, [
			            { address: validatedAddress, family: 4 }
			        ]);
			    } else {
			        callback(null, validatedAddress, 4);
			    }
		     },

	    headers: {
	        'User-Agent': 'UdacityImageFilterLab/1.0 (educational image processing)'
	    }
	}, (response) => {
	            if (response.statusCode !== 200) {
	                response.resume();
	                return reject(
	                    new Error(`Image download failed: HTTP ${response.statusCode}`)
	                );
	            }

		const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
		const chunks = [];
		let totalSize = 0;

		response.on('data', (chunk) => {
                totalSize += chunk.length;

	                if (totalSize > MAX_IMAGE_SIZE) {
	                    response.destroy(
	                        new Error('Image exceeds the 10 MB size limit.')
	                    );
	                    return;
	                }

	                chunks.push(chunk);
	            });

	        response.on('end', () => {
			resolve(Buffer.concat(chunks));
	        });

	        response.on('error', reject);
	});

        request.on('timeout', () => {
            request.destroy(new Error('Image download timed out.'));
        });

        request.on('error', reject);
    });
} finally {
    clearTimeout(totalTimeout);
}

      const photo = await Jimp.read(imageBuffer);

      const outpath =
        "/tmp/filtered." + Math.floor(Math.random() * 2000) + ".jpg";
      await photo
        .resize(256, 256) // resize
        .quality(60) // set JPEG quality
        .greyscale() // set greyscale
        .write(outpath, (img) => {
          resolve(outpath);
        });
    } catch (error) {
      reject(error);
    }
  });
}

// deleteLocalFiles
// helper function to delete files on the local disk
// useful to cleanup after tasks
// INPUTS
//    files: Array<string> an array of absolute paths to files
 export async function deleteLocalFiles(files) {
  for (let file of files) {
    fs.unlinkSync(file);
  }
}
