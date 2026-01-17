pub fn make_greeting(name: &str) -> String {
    format!("Hello, {}!", name)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn formats_hello_name() {
        assert_eq!(make_greeting("World"), "Hello, World!");
        assert_eq!(make_greeting(""), "Hello, !");
    }
}

