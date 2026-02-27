const dragonBallZContainer = document.querySelector('#dragon-ball')
const fetchButton = document.querySelector('#fetch-btn')
const loadMoreButton = document.querySelector('#load-more-btn')
const searchInput = document.querySelector('#search-input')

//state 
let allCharacters = []
let visibleCount = 0
const LIMIT = 10
let abortController = null

async function fetchDragonBallZ() {
    try {
        if (abortController) {
            abortController.abort()
        }
        abortController = new AbortController()

        fetchButton.disabled = true
        loadMoreButton.textContent = '...Loading'

        const response = await fetch('https://dragonball-api.com/api/characters?limit=50', {
            signal: abortController.signal
        })
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const dragonBallZCharacters = await response.json()
        //console.log(dragonBallZCharacters)

        allCharacters = normalizeToArray(dragonBallZCharacters)

        visibleCount = 0
        // So this shoudl render the 10 characters
        loadMoreCharacters()

        updateLoadMoreButton()

        // Now, let's display some data
        return dragonBallZCharacters// Return the data for a future use case
    } catch (error) {
        if (error.name === 'AbortError') {
            console.log('Fetch aborted')  // don't show error to user for this one
            return
        }
    } finally {
        fetchButton.disabled = false
        fetchButton.textContent = 'Get Dragon Ball Z'
    }
}

async function searchCharacters(name) {
    try {
        if (abortController) {
            abortController.abort()
        }
        abortController = new AbortController()

        // Loading states
        dragonBallZContainer.innerHTML = '<p>Searching...</p>'
        loadMoreButton.disabled = true


        const response = await fetch(`https://dragonball-api.com/api/characters?name=${name}`, {
            signal: abortController.signal
        })
        const data = await response.json()

        const normalizeData = normalizeToArray(data)

        allCharacters = normalizeData
        visibleCount = 0
        dragonBallZContainer.innerHTML = ''

        loadMoreCharacters()
        updateLoadMoreButton()

    } catch (error) {
        console.error('search errors', error)
        if (error.name === 'AbortError') {
            console.log('Fetch aborted')  // don't show error to user for this one
            return
        }
    }
}

function loadMoreCharacters() {
    const nextBatch = allCharacters.slice(visibleCount, visibleCount + LIMIT)

    nextBatch.forEach(character => {
        const characterElement = document.createElement('div')
        characterElement.textContent = `Name: ${character.name}, Race: ${character.race}, Ki: ${character.ki}`
        dragonBallZContainer.appendChild(characterElement)
    })

    visibleCount += nextBatch.length
    updateLoadMoreButton()
}

function updateLoadMoreButton() {
    if (visibleCount >= allCharacters.length) {
        loadMoreButton.disabled = true
        loadMoreButton.textContent = 'No More Characters'
    } else {
        loadMoreButton.disabled = false
        loadMoreButton.textContent = `Load More (${allCharacters.length - visibleCount} remaining)`
    }
}

function normalizeToArray(data) {
    if (Array.isArray(data)) return data          // search returns []
    if (Array.isArray(data?.items)) return data.items // browse returns { items: [] }
    return []
}

function clearSearch() {
    allCharacters = []  // wipe the old search results
    visibleCount = 0
    dragonBallZContainer.innerHTML = ''
    fetchDragonBallZ()  // always re-fetch the full list
}

function debounce(fn, delay = 300) {
    let timerId
    return (...args) => {
        clearTimeout(timerId)
        timerId = setTimeout(() => fn(...args), delay)
    }
}

const debouncedSearch = debounce((value) => {
    const q = value.trim()
    if (!q) {
        clearSearch()     // browse mode
        return
    }
    searchCharacters(q)      // search mode
}, 300)

searchInput.addEventListener('input', (e) => {
    debouncedSearch(e.target.value)
})


fetchButton.addEventListener('click', fetchDragonBallZ)
loadMoreButton.addEventListener('click', loadMoreCharacters)