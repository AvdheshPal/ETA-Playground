// etaHelper.js
import { Eta } from 'eta';

// We initialize Eta with specific settings for a playground environment
// useWith: true allows us to use variables directly (e.g., <%= name %> instead of <%= it.name %>) 
// if desired, though 'it' is safer.
const etaInstance = new Eta({ 
    useWith: true,
    varName: 'it' // Ensures usage of <%= it.name %>
});

export { etaInstance };