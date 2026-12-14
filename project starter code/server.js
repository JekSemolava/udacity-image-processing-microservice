import express from 'express';
import bodyParser from 'body-parser';
import {filterImageFromURL, deleteLocalFiles} from './util/util.js';



  // Init the Express application
  const app = express();

  // Set the network port
  const port = process.env.PORT || 8082;

  // Use the body parser middleware for post requests
  app.use(bodyParser.json());

  // @TODO1 IMPLEMENT A RESTFUL ENDPOINT
  // GET /filteredimage?image_url={{URL}}
  // endpoint to filter an image from a public url.
  // IT SHOULD
  //    1
  //    1. validate the image_url query
  //    2. call filterImageFromURL(image_url) to filter the image
  //    3. send the resulting file in the response
  //    4. deletes any files on the server on finish of the response
  // QUERY PARAMATERS
  //    image_url: URL of a publicly accessible image
  // RETURNS
  //   the filtered image file [!!TIP res.sendFile(filteredpath); might be useful]

    /**************************************************************************** */

  app.get('/filteredimage', async(req, res) => {
      console.log('Filtered image endpoint reached!');
        const imageUrl = req.query.image_url;
        console.log('Received image URL:', imageUrl);
        if (typeof imageUrl !== 'string' || !imageUrl.trim()){
          return res.status(422).send('A valid image_url is required.');
        }

        let parsedUrl;

        try {
          parsedUrl = new URL(imageUrl);

          console.log('Parsed protocol:', parsedUrl.protocol);
          console.log('Protocol:', JSON.stringify(parsedUrl.protocol));
          console.log('Is HTTP:', parsedUrl.protocol === 'http:');
          console.log('Is HTTPS:', parsedUrl.protocol === 'https:');

            if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
              return res.status(422).send('Only HTTP and HTTPS URLs are supported.');
            }

	   const hostname = parsedUrl.hostname.toLowerCase();

	   if (
		hostname === 'localhost' ||
		hostname === '127.0.0.1' ||
		hostname === '0.0.0.0' ||
		hostname === '169.254.169.254' ||
		hostname === '::1'
	   ) {
		return res.status(422).send(
			'Local and internal image URLs are not allowed.'
		);
	   }

        } catch (error) {
          return res.status(422).send('Invalid image URL.');
        }

        let filteredPath;

        try {
          console.log('Starting image filtering...');
          filteredPath = await filterImageFromURL(imageUrl);
          console.log('Image filtering completed:', filteredPath);

          res.sendFile(filteredPath, async (error) => {
            if (filteredPath) {
              try {
                await deleteLocalFiles([filteredPath]);
              } catch (cleanupError) {
                console.error('File cleanup failed:', cleanupError);
              }
            }

            if (error) {
              console.error('Error sending image:', error);

              if (!res.headersSent){
                res.status(500).send('Unable to send filered image.');
              }
            }
          });
        } catch (error) {
          console.error('Image processing failed:', error);
          return res.status(422).send('Unable to process the provided image URL.');
        }
    });
  //! END @TODO1

  // Root Endpoint
  // Displays a simple message to the user
  app.get( "/", async (req, res) => {
    res.send("try GET /filteredimage?image_url={{}}")
  } );


  // Start the Server
  app.listen( port, () => {
      console.log( `server running http://localhost:${ port }` );
      console.log( `press CTRL+C to stop server` );
  } );
