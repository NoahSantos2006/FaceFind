const searchClear = document.getElementById("search-images-clear")

// error inputs
const noSearchImagesWarning = document.getElementById("no-search-images")
const noReferenceImageWarning = document.getElementById("no-reference-image")
const noSearchImagesExit = document.getElementById("no-search-images-exit")
const noReferenceImageExit = document.getElementById("no-reference-image-exit")

/*

When (an) image(s) is inputted to the search or reference photos we automatically upload it to the server.

We do this with an .addEventListener("change") on both searchImages and referenceImages, and we send the images in 
a formData way which automatically gets made into a list in python. 

    - If we wanted to extract all the photos in the formData in js then we would use const files = formData.getAll("images")

*/

// image inputs
const searchImages = document.getElementById("search-images")
const referenceImage = document.getElementById("reference-image")

const searchImageFiles = []
const referenceImageFiles = []
const matchImageFiles = []
const nonMatchImageFiles = []
let searchImagePreviousLength = 0
const searchGallery = document.getElementById("search-image-gallery")
const searchGalleryContainer = document.getElementById("search-image-gallery-container")

const scan_images_buttons = document.getElementById("scan-images-buttons")
const referenceImageShowcaseContainer = document.getElementById("reference-image-showcase-container")

const search_gallery_image = document.getElementsByClassName("")

const loading_bar_container = document.getElementById("loading-container")

function reset_all() {
    const non_matched_photos_gallery = document.getElementById("non-matched-photos-gallery")
    while (non_matched_photos_gallery.firstElementChild) {
        non_matched_photos_gallery.firstElementChild.remove()
    }
    nonMatchImageFiles.length = 0


    const matched_photos_gallery = document.getElementById("matched-photos-gallery")
    while (matched_photos_gallery.firstElementChild) {
        matched_photos_gallery.firstElementChild.remove()
    }
    matchImageFiles.length = 0

    const number_photos_scanned_atrribute = document.getElementById("number-photos-scanned-attribute")
    while (number_photos_scanned_atrribute.firstElementChild) {
        number_photos_scanned_atrribute.firstElementChild.remove()
    }

    const match_image_attribute_container = document.getElementById("match-image-attribute-container")
    while (match_image_attribute_container.firstElementChild) {
        match_image_attribute_container.firstElementChild.remove()
    }
    
    const non_match_image_attribute_container = document.getElementById("non-match-image-attribute-container")
    while (non_match_image_attribute_container.firstElementChild) {
        non_match_image_attribute_container.firstElementChild.remove()
    }

    document.getElementById("loading-bar").style.width = "0%"
    document.getElementById("search-image-upload-container").removeAttribute("hidden")

    clear_photos("reference-photo")
    clear_photos("search-photos")
    clear_photos("match-photos")
    change_visibility()
}

function change_visibility() {
    
    if (referenceImageFiles.length > 0) {
        document.getElementById("reference-image-choose-files").hidden = true
        referenceImageShowcaseContainer.removeAttribute("hidden")
        document.getElementById("reference-image-container").style.border = "none"
        document.getElementById("reference-image-choose-files").classList.remove("clickable")
    } else {
        document.getElementById("reference-image-choose-files").removeAttribute("hidden")
        document.getElementById("reference-image-container").style.border = "2px dashed #8F8F8F"
        referenceImageShowcaseContainer.hidden = true
        document.getElementById("reference-image-choose-files").classList.add("clickable")
    }

    if (searchImageFiles.length > 0) {
        searchGalleryContainer.removeAttribute("hidden")
    } else {
        searchGalleryContainer.hidden = true
    }

    if (matchImageFiles.length > 0 || nonMatchImageFiles.length > 0) {
        document.getElementById("match-images-after-scanning").removeAttribute("hidden")
        document.getElementById("match-images-starting").hidden = true
        document.getElementById("match-images-container").style.border = "none"
        document.getElementById("scan-images-button-container").hidden = true
    } else {
        document.getElementById("match-images-after-scanning").hidden = true
        document.getElementById("match-images-starting").removeAttribute("hidden")
        document.getElementById("match-images-container").style.border = "2px dotted gray"
        document.getElementById("scan-images-button-container").removeAttribute("hidden")
    }

    if (nonMatchImageFiles.length === 0) {
        document.getElementById("non-matched-photos-title").hidden = true
    } else {
        document.getElementById("non-matched-photos-title").removeAttribute("hidden")
    }

    if (matchImageFiles.length === 0) {
        document.getElementById("matched-photos-title").hidden = true
    } else {
        document.getElementById("matched-photos-title").removeAttribute("hidden")
    }

}

searchImages.addEventListener("change", async () => {

    const formData = new FormData()

    for (const file of searchImages.files) {
        formData.append("uploaded-search-images", file)
    }

    formData.set("type", "search")

    const response = await fetch (

        "/api/upload-photos",
        {
            method:"POST",
            body: formData
        }
    )

    const result = await response.json()
    let curr_index = searchImagePreviousLength

    for (const curr_src of result['photos']) {

        // create a temporary link to the photo so the browser can have it and create an array for it

        const cell = document.createElement("div")
        cell.id = `search-image-gallery-cell-${searchImagePreviousLength}`
        cell.classList.add("search-image-gallery-cell")

        const x_overlay = document.createElement("img")
        x_overlay.id = `search-image-gallery-cell-${searchImagePreviousLength}-x-icon`
        x_overlay.classList.add("search-gallery-overlay-x", "clickable")
        x_overlay.src = "../static/icons/x_icon.png"

        x_overlay.addEventListener("click", () => {

            const item = x_overlay.parentElement;
            const galleryItems = [...item.parentElement.children];
            const currIndex = galleryItems.indexOf(item);

            URL.revokeObjectURL(searchImageFiles[currIndex].url);
            searchImageFiles.splice(currIndex, 1);

            item.remove();

            searchImagePreviousLength = searchImageFiles.length;

            if (searchImagePreviousLength % 4 === 0) {
                const box = document.getElementById("search-outer-upload-box");
                const currentHeight = parseInt(getComputedStyle(box).height);
                box.style.height = currentHeight - 80 + "px";
            }

            change_visibility();

        });

        searchImageFiles.push(curr_src)
        const img = document.createElement("img")

        img.id = "search-gallery-image-" + searchImagePreviousLength
        img.src = searchImageFiles[searchImagePreviousLength]
        img.classList.add("search-image-gallery-image")
        if (searchImagePreviousLength % 4 == 0) {

            const box = document.getElementById("search-outer-upload-box")
            const currentHeight = parseInt(getComputedStyle(box).height)
            box.style.height = (currentHeight + 80) + "px"
        }
        
        cell.appendChild(img)
        cell.appendChild(x_overlay)

        searchGallery.appendChild(cell)
        searchImagePreviousLength++

    }

    change_visibility()

})

referenceImage.addEventListener("change", async () => {

    const formData = new FormData()

    for (const file of referenceImage.files) {
        formData.append("uploaded-reference-image", file)
    }

    formData.set("type", "reference")

    const response = await fetch (

        "/api/upload-photos",
        {
            method:"POST",
            body: formData
        }
    )

    const result = await response.json()

    if (result['status'] == 1) {

        clear_photos("reference-photo")
        alert("More than 1 face scanned in reference photo.")

    } else {
        if (referenceImageFiles.length == 0) {

            const img = document.createElement("img")
            img.id = "reference-image-1"
            img.src = result['photos'][0]
            referenceImageFiles.push(result['photos'][0])
            img.classList.add("reference-image-showcase")

            const x_overlay = document.createElement("img")
            x_overlay.id="reference-image-overlay-x"
            x_overlay.classList.add("overlay-x")
            x_overlay.classList.add("non-matched-photos-title-icon")
            x_overlay.classList.add("clickable")
            x_overlay.src = "../static/icons/x_icon.png"

            x_overlay.addEventListener("click", () => {

                referenceImage.value = ""
                referenceImageFiles.length = 0

                clear_photos("reference-photo")
                
                change_visibility()

            })

            referenceImageShowcaseContainer.appendChild(x_overlay)
            referenceImageShowcaseContainer.appendChild(img)

            change_visibility()

        } else if (referenceImageFiles.length == 1) {

            document.getElementById("reference-image-1").src = result['photos'][0]
            referenceImageFiles[0] = result['photos'][0]

        } else {
            alert("There are more than 2 srcs in referenceImageFiles.")
        } 
    }

})

let dot = 0
async function updateProgress() {

    const response = await fetch("/api/progress")
    const progress = await response.json()

    if (!progress.status) {
        dot = dot % 3 + 1
        document.getElementById("loading-text").innerText = `Loading${".".repeat(dot)}`
        const current_progress = progress.current / progress.total
        document.getElementById("loading-bar").style.width = `${current_progress*100}%`
        setTimeout(updateProgress, 500)
    } else {

        loading_bar_container.hidden = true
        show_match_photos(progress['matches'], progress['non-matches'])
    }
}

const scanPhotosButton = document.getElementById("scan-images-button-container")
scanPhotosButton.addEventListener("click", scanPhotos)

async function scanPhotos() {

    const response = await fetch (
        "/api/scan-images",
        {
            method: "POST"
        }
    )

    const result = await response.json()

    console.log(result)

    switch (result.status) {
        case 0: {
            document.getElementById("scan-images-button-container").hidden = true
            document.getElementById("loading-container").removeAttribute("hidden")
            document.querySelectorAll(".search-gallery-overlay-x").forEach(element => {
                element.hidden = true
            })
            document.getElementById("reference-image-overlay-x").hidden = true

            document.getElementById("search-image-upload-container").hidden = true
            const box = document.getElementById("search-outer-upload-box");
            const currentHeight = parseInt(getComputedStyle(box).height);
            box.style.height = currentHeight - 80 + "px"

            updateProgress(); 
            break;
        }
        case 1: alert("Upload a reference photo."); break;
        case 2: alert("Upload group photos."); break;
        case 3: alert("Upload a reference photo and group photos."); break;
        case 500: alert("Internal Server Error 500"); break;

    }

}

async function clear_photos(type) {

    const response = await fetch (
        "/api/clear-images",
        {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 'type': type })
        }
    )

    const result = await response.json()


    if (result.success) {

        switch (result.type) {

            case "search-photos": {

                // Clear the search-image-gallery so all the elements don't reappear after uploading new photos
                searchGallery.replaceChildren()
                searchImagePreviousLength = 0
                searchImageFiles.length = 0
                searchImages.value = ""
                
                const box = document.getElementById("search-outer-upload-box").style.height = "140px"
                change_visibility()
                break
            }

            case "reference-photo": {

                referenceImageShowcaseContainer.replaceChildren()
                referenceImageFiles.length = 0
                referenceImage.value = ""
                
                change_visibility()
                break
            }

            case "match-photos": {

                document.getElementById("matched-photos-gallery").replaceChildren()
                document.getElementById("non-matched-photos-gallery").replaceChildren()
                document.getElementById("number-photos-scanned-attribute").replaceChildren()
                document.getElementById("match-image-attribute-container").replaceChildren()
                document.getElementById("non-match-image-attribute-container").replaceChildren()

                break

            }
        }

        await fetch ("/", {method: "POST"})
    }

    return 0

}

function add_scanned_photos(matches, non_matches) {

    // for matches
    for (const curr_src of matches) {

        const cell = document.createElement("div")
        cell.classList.add("cell")

        const matched_img = document.createElement("img")
        matched_img.src = curr_src

        const overlay = document.createElement("p")
        overlay.classList.add("overlay")
        const parts = curr_src.split("\\")
        overlay.innerText = parts[parts.length-1]

        cell.appendChild(matched_img)
        cell.appendChild(overlay)

        document.getElementById("matched-photos-gallery").appendChild(cell)
    }

    // for non-matches
    for (const curr_src of non_matches) {

        const curr_img = document.createElement("img")
        curr_img.classList.add("non-matched-photo")
        curr_img.style.opacity = "0.5"
        curr_img.src = curr_src

        document.getElementById("non-matched-photos-gallery").appendChild(curr_img)

    }

}

function show_match_photos(matches, non_matches) {

    matchImageFiles.push(...matches)
    nonMatchImageFiles.push(...non_matches)

    // for photos scanned
    const total_photos_scanned_attribute = document.getElementById("number-photos-scanned-attribute")
    const total_photos_number_attribute = document.createElement("p")
    const total_photos_title_attribute = document.createElement("p")
    total_photos_number_attribute.textContent = matchImageFiles.length + nonMatchImageFiles.length
    total_photos_number_attribute.classList.add("number-attribute")
    total_photos_title_attribute.textContent = "PHOTOS SCANNED"
    total_photos_title_attribute.classList.add("title-attribute")

    total_photos_scanned_attribute.appendChild(total_photos_number_attribute)
    total_photos_scanned_attribute.appendChild(total_photos_title_attribute)

    // for images where the user was found
    const match_scanned_attribute = document.getElementById("match-image-attribute-container")
    const match_number_attribute = document.createElement("p")
    const match_title_attribute = document.createElement("p")
    match_number_attribute.textContent = matchImageFiles.length
    match_number_attribute.classList.add("number-attribute")
    match_title_attribute.textContent = "YOU WERE FOUND"
    match_title_attribute.classList.add("title-attribute")

    match_scanned_attribute.appendChild(match_number_attribute)
    match_scanned_attribute.appendChild(match_title_attribute)
    
    // for images where user was not found
    const non_match_scanned_attribute = document.getElementById("non-match-image-attribute-container")
    const non_match_number_attribute = document.createElement("p")
    const non_match_title_attribute = document.createElement("p")
    non_match_number_attribute.textContent = nonMatchImageFiles.length
    non_match_number_attribute.classList.add("number-attribute")
    non_match_title_attribute.textContent = "NOT PRESENT"
    non_match_title_attribute.classList.add("title-attribute")

    non_match_scanned_attribute.appendChild(non_match_number_attribute)
    non_match_scanned_attribute.appendChild(non_match_title_attribute)

    change_visibility()
    add_scanned_photos(matches, non_matches)

    document.getElementById("match-images-container").style.border = "none"

}



const reset_button = document.getElementById("reset-button-container")
reset_button.addEventListener("click", reset_all)

window.addEventListener("load", reset_all)